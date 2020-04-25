from .cases import BaseTestCase
from ..models import User
from testfixtures import compare


class UserManagerTestCase(BaseTestCase):

    def __create_action_test_helper(self, is_superuser_and_staff: bool, method_name: str) -> None:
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
        user.full_clean()
        requested_user = User.objects.get(email=user.email)
        self.assertEqual(user.is_superuser, is_superuser_and_staff)
        self.assertEqual(user.is_staff, is_superuser_and_staff)
        self.assertEqual(requested_user.pesel, user.pesel)
        self.assertEqual(requested_user.phone, user.phone)
        self.assertEqual(requested_user.name, user.name)
        self.assertEqual(requested_user.surname, user.surname)
        self.assertTrue(requested_user.is_active)
        compare(requested_user, user)

    def test_create_user_extra_fields(self) -> None:
        self.__create_action_test_helper(is_superuser_and_staff=False, method_name="create_user")

    def test_create_superuser_extra_fields(self) -> None:
        self.__create_action_test_helper(is_superuser_and_staff=True, method_name="create_superuser")
