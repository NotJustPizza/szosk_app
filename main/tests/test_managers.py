from .cases import BaseTestCase
from ..models import User
from testfixtures import compare

class UserManagerTestCase(BaseTestCase):

    def __create_action_test_helper(self, is_superuser: bool, method) -> None:
        name, surname=self.fake.name_tuple()
        user=method(
            pesel=self.fake.pesel(0),
            password=self.fake.password(),
            email=self.fake.email(),
            phone=self.fake.e164(),
            name=name,
            surname=surname
        )
        requested_user=User.objects.get(email=user.email)
        self.assertEqual(user.is_superuser, is_superuser)
        self.assert_fields_and_compare_users(user, requested_user)

    def assert_fields_and_compare_users(self, user: User, requested_user: User) -> None:
        self.assertEqual(requested_user.pesel, user.pesel)
        self.assertEqual(requested_user.phone, user.phone)
        self.assertEqual(requested_user.name, user.name)
        self.assertEqual(requested_user.surname, user.surname)
        self.assertTrue(requested_user.is_active)
        compare(requested_user, user)

    def test_create_user_extra_fields(self) -> None:
        self.__create_action_test_helper(False, User.objects.create_user)

    def test_create_superuser_extra_fields(self) -> None:
        self.__create_action_test_helper(True, User.objects.create_superuser)
