from ..models import ResetToken
from .utils.cases import BaseTestCase


class RulesTestCase(BaseTestCase):

    def setUp(self):
        self.user, _ = self.create_user()
        self.reset_token = ResetToken(user=self.user)

        self.other_user, _ = self.create_user()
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