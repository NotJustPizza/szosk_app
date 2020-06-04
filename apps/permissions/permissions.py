from rest_framework.permissions import DjangoObjectPermissions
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
