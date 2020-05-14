from django.core.exceptions import ImproperlyConfigured, PermissionDenied
from django.contrib.auth.models import PermissionsMixin as DjangoModelPermissionsMixin
from rest_framework.permissions import DjangoObjectPermissions, DjangoModelPermissions, IsAuthenticated

import logging

logger = logging.getLogger('main.permissions')


class ObjectPermissions(DjangoObjectPermissions):
    SAFE_METHODS = ('GET', 'HEAD', 'OPTIONS')

    perms_map = {
        'GET': ['%(app_label)s.view_%(model_name)s'],
        'OPTIONS': ['%(app_label)s.view_%(model_name)s'],
        'HEAD': ['%(app_label)s.view_%(model_name)s'],
        'POST': ['%(app_label)s.add_%(model_name)s'],
        'PUT': ['%(app_label)s.change_%(model_name)s'],
        'PATCH': ['%(app_label)s.change_%(model_name)s'],
        'DELETE': ['%(app_label)s.delete_%(model_name)s'],
    }

    def has_permission(self, request, view) -> bool:
        logger.debug(f'ObjectPermissions: Skipped checking permissions for user: {request.user}'
                     f' to view: {view} with result: True')

        return True

    def has_object_permission(self, request, view, obj) -> bool:
        result = super().has_object_permission(request, view, obj)
        logger.debug(f'ObjectPermissions: Checking object permissions for user: {request.user}'
                     f' to view: {view} with object: {obj} and result: {result}')

        return result


class ModelPermissions(DjangoModelPermissions):
    def has_permission(self, request, view) -> bool:
        result = super().has_permission(request, view)
        logger.debug(f'ModelPermissions: Checking permissions for user: {request.user}'
                     f' to view: {view} with result: {result}')

        return result


class ModelPermissionsMixin(DjangoModelPermissionsMixin):
    # Disabled group permissions
    groups = None

    class Meta:
        abstract = True


# Forked from rules.contrib.rest_framework.AutoPermissionViewSetMixin
class PermissionViewSetMixin:
    permission_type_map = {
        'list':  'view',
        'retrieve': 'view',
        'metadata': 'view',
        'create': 'add',
        'partial_update': 'change',
        'update': 'change',
        'destroy': 'delete',
    }
    permission_type_map_overrides = {}

    # Replace model perms by object only perms for all actions except "list"
    permission_classes_by_action = {
        'list': (IsAuthenticated, ModelPermissions),
        'retrieve': (IsAuthenticated, ObjectPermissions),
        'metadata': (IsAuthenticated, ObjectPermissions),
        'create': (IsAuthenticated, ObjectPermissions),
        'partial_update': (IsAuthenticated, ObjectPermissions),
        'update': (IsAuthenticated, ObjectPermissions),
        'destroy': (IsAuthenticated, ObjectPermissions)
    }

    permission_classes_by_action_overrides = {}

    # Same as in original class, except for self.permission_type_map replaced by get_permission_type_map
    def initial(self, *args, **kwargs):
        """Ensures user has permission to perform the requested action."""
        super().initial(*args, **kwargs)

        if not self.request.user:
            return

        try:
            if self.request.method.lower() not in self.http_method_names:
                raise AttributeError
            handler = getattr(self, self.request.method.lower())
        except AttributeError:
            return

        try:
            perm_type = self.get_permission_type_map()[self.action]
        except KeyError:
            raise ImproperlyConfigured(
                "AutoPermissionViewSetMixin tried to authorize a request with the "
                "{!r} action, but permission_type_map only contains: {!r}".format(
                    self.action, self.get_permission_type_map()
                )
            )
        if perm_type is None:
            return

        obj = None
        extra_actions = self.get_extra_actions()
        if handler.__func__ in extra_actions:
            if handler.detail:
                obj = self.get_object()
        elif self.action not in ("create", "list"):
            obj = self.get_object()

        perm = self.get_queryset().model.get_perm(perm_type)
        if not self.request.user.has_perm(perm, obj):
            raise PermissionDenied

    def get_permission_type_map(self):
        # We can't just override self.var, cuz it will affect all child classes
        type_map = self.permission_type_map.copy()
        type_map_overrides = self.permission_type_map_overrides.copy()

        for override in type_map_overrides:
            type_map[override] = type_map_overrides[override]

        return type_map

    def get_permissions_classes_by_action(self):
        # We can't just override self.var, cuz it will affect all child classes
        classes = self.permission_classes_by_action.copy()
        classes_overrides = self.permission_classes_by_action_overrides.copy()

        for override in classes_overrides:
            classes[override] = classes_overrides[override]

        return classes

    def get_permissions(self):
        try:
            # return permission_classes depending on `action`
            return [permission() for permission in self.get_permissions_classes_by_action()[self.action]]
        except KeyError:
            # action is not set return default permission_classes
            return [permission() for permission in self.permission_classes]


# Forked from field_permissions.api.rest_framework.FieldPermissionSerializerMixin
class FieldPermissionSerializerMixin:
    """
    ModelSerializer logic for marking fields as ``read_only=True`` when a user is found not to have
    change permissions.
    """
    def __init__(self, *args, **kwargs):
        super(FieldPermissionSerializerMixin, self).__init__(*args, **kwargs)

        if self.instance is not None and len(self.instance) == 1:
            user = self.context['request'].user
            model = self.Meta.model
            model_field_names = [f.name for f in model._meta.get_fields()]  # this might be too broad

            for name in model_field_names:
                if name in self.fields and not self.instance[0].has_field_perm(user, field=name):
                    self.fields[name].read_only = True
