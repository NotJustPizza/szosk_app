from django.contrib.auth.models import Permission
from .cases import BaseTestCase
from ..backends import ModelBackend, ObjectBackend
from ..models import User, ResetToken


class ModelBackendTestCase(BaseTestCase):

    def setUp(self):
        self.model_backend = ModelBackend()
        name, surname = self.fake.name_tuple()
        self.user = User.objects.create_user(
            pesel=self.fake.pesel(),
            password=self.fake.password(),
            email=self.fake.email(),
            phone=self.fake.e164(),
            name=name,
            surname=surname
        )

    def __add_and_test_added_permissions_helper(self, app_label: str, permission_codename: str) -> None:
        permission = Permission.objects.get(codename=permission_codename)
        permission_code = f"{app_label}.{permission_codename}"
        self.assertFalse(self.model_backend.has_perm(self.user, permission_code))
        self.user.user_permissions.add(permission)

        # cache
        self.user = User.objects.get(pk=self.user.pk)

        self.assertTrue(self.model_backend.has_perm(self.user, permission_code))

    def test_add_permissions(self) -> None:
        self.__add_and_test_added_permissions_helper("main", "add_user")
        self.__add_and_test_added_permissions_helper("main", "delete_user")
        self.__add_and_test_added_permissions_helper("knox", "view_authtoken")

    def test_authenticate(self) -> None:
        authenticate = self.model_backend.authenticate(self.user)
        self.assertEqual(authenticate, None)

    def test_get_user(self) -> None:
        requested_user = self.model_backend.get_user(self.user.id)
        self.assertEqual(requested_user.id, self.user.id)

    def test_get_user_permissions(self) -> None:
        user_permissions = self.model_backend.get_user_permissions(self.user)
        self.assertEqual(user_permissions, set())

    def test_get_group_permissions(self) -> None:
        group_permissions = self.model_backend.get_group_permissions(self.user)
        self.assertEqual(group_permissions, set())

    def test_get_all_permissions(self) -> None:
        all_permissions = self.model_backend.get_all_permissions(self.user)
        self.assertEqual(all_permissions, set())

    def test_user_can_authenticate(self) -> None:
        can_authenticate = self.model_backend.user_can_authenticate(self.user)
        self.assertTrue(can_authenticate)


class ObjectBackendTestCase(BaseTestCase):

    def setUp(self):
        self.object_backend = ObjectBackend()
        name, surname = self.fake.name_tuple()
        self.user = User.objects.create_user(
            pesel=self.fake.pesel(),
            password=self.fake.password(),
            email=self.fake.email(),
            phone=self.fake.e164(),
            name=name,
            surname=surname
        )
        self.reset_token = ResetToken(user=self.user)

        other_name, other_surname = self.fake.name_tuple()
        self.other_user = User.objects.create_user(
            pesel=self.fake.pesel(),
            password=self.fake.password(),
            email=self.fake.email(),
            phone=self.fake.e164(),
            name=other_name,
            surname=other_surname
        )
        self.other_reset_token = ResetToken(user=self.other_user)

    def test_authenticate(self):
        authenticate = self.object_backend.authenticate(self.user)
        self.assertEqual(authenticate, None)

    def test_has_perm_self_self(self) -> None:
        self.assertTrue(self.object_backend.has_perm(self.user, 'main.view_user', self.user))
        self.assertTrue(self.object_backend.has_perm(self.user, 'main.add_user', self.user))
        self.assertTrue(self.object_backend.has_perm(self.user, 'main.change_user', self.user))
        self.assertTrue(self.object_backend.has_perm(self.user, 'main.delete_user', self.user))
        self.assertTrue(self.object_backend.has_perm(self.user, 'main.view_resettoken', self.reset_token))
        self.assertTrue(self.object_backend.has_perm(self.user, 'main.add_resettoken', self.reset_token))
        self.assertFalse(self.object_backend.has_perm(self.user, 'main.change_resettoken', self.reset_token))
        self.assertTrue(self.object_backend.has_perm(self.user, 'main.delete_resettoken', self.reset_token))

    def test_has_perm_self_other(self) -> None:
        self.assertFalse(self.object_backend.has_perm(self.user, 'main.view_user', self.other_user))
        self.assertFalse(self.object_backend.has_perm(self.user, 'main.add_user', self.other_user))
        self.assertFalse(self.object_backend.has_perm(self.user, 'main.change_user', self.other_user))
        self.assertFalse(self.object_backend.has_perm(self.user, 'main.delete_user', self.other_user))
        self.assertFalse(self.object_backend.has_perm(self.user, 'main.view_resettoken', self.other_reset_token))
        self.assertFalse(self.object_backend.has_perm(self.user, 'main.add_resettoken', self.other_reset_token))
        self.assertFalse(self.object_backend.has_perm(self.user, 'main.change_resettoken', self.other_reset_token))
        self.assertFalse(self.object_backend.has_perm(self.user, 'main.delete_resettoken', self.other_reset_token))