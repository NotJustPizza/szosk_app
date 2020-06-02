from django.contrib.auth.backends import ModelBackend as DjangoModelBackend
from rules.permissions import ObjectPermissionBackend
import logging


logger = logging.getLogger('main.permissions')


class ModelBackend(DjangoModelBackend):
    supports_object_permissions = False

    # Disable permissions checking
    def has_perm(self, user_obj, perm: str, obj: object = None) -> bool:
        return False


class ObjectBackend(ObjectPermissionBackend):
    supports_object_permissions = True

    def has_perm(self, user, perm: str, *args, **kwargs) -> bool:
        result = super().has_perm(user, perm, *args, **kwargs)
        logger.debug(f'ObjectBackend: Checking if user: {user} has object permission: {perm}'
                     f' with result: {result}')

        return result
