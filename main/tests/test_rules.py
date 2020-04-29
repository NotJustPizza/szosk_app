from main.backends import ObjectBackend
from main.models import ResetToken, User
from main.tests.cases import BaseTestCase


class RulesTestCase(BaseTestCase):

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

    def test_has_perm_user_self(self) -> None:
        self.assertTrue(self.user.has_perm('main.view_user', self.user))
        self.assertTrue(self.user.has_perm('main.add_user', self.user))
        self.assertTrue(self.user.has_perm('main.change_user', self.user))
        self.assertTrue(self.user.has_perm('main.delete_user', self.user))
        self.assertTrue(self.user.has_perm('main.view_resettoken', self.reset_token))
        self.assertTrue(self.user.has_perm('main.add_resettoken', self.reset_token))
        self.assertFalse(self.user.has_perm('main.change_resettoken', self.reset_token))
        self.assertTrue(self.user.has_perm('main.delete_resettoken', self.reset_token))

    def test_has_perm_user_other(self) -> None:
        self.assertFalse(self.user.has_perm('main.view_user', self.other_user))
        self.assertFalse(self.user.has_perm('main.add_user', self.other_user))
        self.assertFalse(self.user.has_perm('main.change_user', self.other_user))
        self.assertFalse(self.user.has_perm('main.delete_user', self.other_user))
        self.assertFalse(self.user.has_perm('main.view_resettoken', self.other_reset_token))
        self.assertFalse(self.user.has_perm('main.add_resettoken', self.other_reset_token))
        self.assertFalse(self.user.has_perm('main.change_resettoken', self.other_reset_token))
        self.assertFalse(self.user.has_perm('main.delete_resettoken', self.other_reset_token))