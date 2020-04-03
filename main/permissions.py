from django.contrib.auth.models import PermissionsMixin, Permission
from rest_framework import permissions
from rules.contrib.rest_framework import AutoPermissionViewSetMixin
import logging

logger = logging.getLogger('main.permissions')


class CustomObjectPermissions(permissions.DjangoObjectPermissions):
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
        logger.debug(f'Skipped checking permissions for user: {request.user} to view: {view} with result: True')

        return True

    def has_object_permission(self, request, view, obj) -> bool:
        result = super().has_object_permission(request, view, obj)
        logger.debug(f'Checking object permissions for user: {request.user} to view: {view} with object: {obj} and result: {result}')

        return result


class CustomModelPermissions(permissions.DjangoModelPermissions):
    def has_permission(self, request, view) -> bool:
        result = super().has_permission(request, view)
        logger.debug(f'Checking permissions for user: {request.user} to view: {view} with result: {result}')

        return result


class CustomPermissionsMixin(PermissionsMixin):
    # Disabled group permissions
    groups = None

    class Meta:
        abstract = True


class CustomAutoPermissionViewSetMixin(AutoPermissionViewSetMixin):
    permission_type_map = {
        'list':  'view',
        'retrieve': 'view',
        'metadata': 'view',
        'create': 'add',
        'partial_update': 'change',
        'update': 'change',
        'destroy': 'delete',
    }

