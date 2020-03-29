from django.contrib.auth.models import PermissionsMixin, Permission
from rest_framework import permissions
from rules.contrib.rest_framework import AutoPermissionViewSetMixin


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


class CustomPermissionsMixin(PermissionsMixin):
    # Disabled group permissions
    groups = None

    class Meta:
        abstract = True


class CustomAutoPermissionViewSetMixin(AutoPermissionViewSetMixin):
    permission_type_map = {
        "list": None,
        "retrieve": "view",
        "metadata": 'view',
        "create": "add",
        "partial_update": "change",
        "update": "change",
        "destroy": "delete",
    }

