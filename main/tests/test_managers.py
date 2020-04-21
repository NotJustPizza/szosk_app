from unittest import TestCase
from ..models import User


class UserManagerTestCase(TestCase):
    @classmethod
    def test_create_user(self) -> None:
        user = User.objects.create_user(pesel="123123124", phone="123456780", password="P@SSW7!B4")
        self.assertFalse(user.is_superuser)

    @classmethod
    def test_create_superuser(self) -> None:
        user = User.objects.create_superuser(pesel="123123125", phone="123456789", password="@OR664D#.,")
        self.assertTrue(user.is_superuser)