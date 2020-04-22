import random
import string
from .cases import ManagerTestCase
from ..models import User
from ..utils import number_to_pesel


class UserManagerTestCase(ManagerTestCase):

    def test_create_user_extra_fields(self) -> None:
        email = self.fake.email()
        pesel = number_to_pesel(1)
        name, surname = self.fake.name().split(maxsplit=1)
        password = str().join(random.choices(string.ascii_uppercase + string.digits, k=random.randint(6, 12)))
        user = User.objects.create_user(
            pesel=pesel,
            password=password,
            email=email,
            phone=self.fake.e164(),
            name=name,
            surname=surname
        )
        requested_user = User.objects.get(email=email)
        self.assertFalse(user.is_superuser)
        self.assertEqual(requested_user.pesel, user.pesel)
        self.assertEqual(requested_user.phone, user.phone)
        self.assertEqual(requested_user.name, user.name)
        self.assertEqual(requested_user.surname, user.surname)
        self.assertTrue(requested_user.is_active)
        self.assertEqual(requested_user, user)

    def test_create_superuser_extra_fields(self) -> None:
        email = self.fake.email()
        pesel = number_to_pesel(2)
        name, surname = self.fake.name().split(maxsplit=1)
        password = str().join(random.choices(string.ascii_uppercase + string.digits, k=random.randint(6, 12)))
        user = User.objects.create_superuser(
            pesel=pesel,
            password=password,
            email=email,
            phone=self.fake.e164(),
            name=name,
            surname=surname
        )
        requested_user = User.objects.get(email=email)
        self.assertTrue(user.is_superuser)
        self.assertEqual(requested_user.pesel, user.pesel)
        self.assertEqual(requested_user.phone, user.phone)
        self.assertEqual(requested_user.name, user.name)
        self.assertEqual(requested_user.surname, user.surname)
        self.assertTrue(requested_user.is_active)
        self.assertEqual(requested_user, user)
