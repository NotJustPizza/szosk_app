from .cases import BaseTestCase
from ..models import User
from testfixtures import compare


class UserManagerTestCase(BaseTestCase):

    def __create_action_test_helper(self, method_name: str) -> [User, User]:
        name, surname = self.fake.name_tuple()
        method = getattr(User.objects, method_name)
        user = method(
            pesel=self.fake.pesel(),
            password=self.fake.password(),
            email=self.fake.email(),
            phone=self.fake.e164(),
            name=name,
            surname=surname
        )
        requested_user = User.objects.get(email=user.email)
        self.assertEqual(requested_user.pesel, user.pesel)
        self.assertEqual(requested_user.phone, user.phone)
        self.assertEqual(requested_user.name, user.name)
        self.assertEqual(requested_user.surname, user.surname)
        self.assertTrue(requested_user.is_active)
        compare(requested_user, user)
        return user, requested_user

    def test_create_user_extra_fields(self) -> None:
        user, requested_user = self.__create_action_test_helper("create_user")
        self.assertEqual(user.is_superuser, False)
        self.assertEqual(user.is_staff, False)
        self.assertEqual(requested_user.is_superuser, False)
        self.assertEqual(requested_user.is_staff, False)

    def test_create_superuser_extra_fields(self) -> None:
        user, requested_user = self.__create_action_test_helper("create_superuser")
        self.assertEqual(user.is_superuser, True)
        self.assertEqual(user.is_staff, True)
        self.assertEqual(requested_user.is_superuser, True)
        self.assertEqual(requested_user.is_staff, True)
