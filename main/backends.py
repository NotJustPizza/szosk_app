from django.contrib.auth.backends import ModelBackend
from rules.permissions import ObjectPermissionBackend
import logging


logger = logging.getLogger('main.permissions')


class CustomModelBackend(ModelBackend):
    # Skip group permissions checking
    def get_group_permissions(self, user_obj, obj: object = None) -> set:
        return set()

    def has_perm(self, user_obj, perm: str, obj: object = None) -> bool:
        result = super().has_perm(user_obj, perm, obj)
        logger.debug(f'Checking if user: {user_obj} has permission: {perm} with result: {result}')

        return result


class CustomObjectBackend(ObjectPermissionBackend):

    def has_perm(self, user, perm: str, *args, **kwargs) -> bool:
        result = super().has_perm(user, perm, *args, **kwargs)
        logger.debug(f'Checking if user: {user} has object permission: {perm} with result: {result}')

        return result
