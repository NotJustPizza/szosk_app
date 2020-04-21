from django.test import TestCase
from ..models import User


class UserManagerTestCase(TestCase):

    def test_create_user(self) -> None:
        pesel="123123123"
        user = User.objects.create_user(
            pesel=pesel,
            password="P@SSW7!B4",
            email="test@com.com",
            phone='123456280'
        )
        requested_user = User.objects.get(pesel=pesel)
        self.assertFalse(user.is_superuser)
        self.assertEqual(requested_user.email, user.email)
        self.assertEqual(requested_user.phone, user.phone)
        self.assertEqual(requested_user, user)

    def test_create_superuser(self) -> None:
        pesel="123123121"
        user = User.objects.create_superuser(
            pesel=pesel,
            password="@OR664D#.,",
            email="test2@com.com",
            phone="123456289"
        )
        requested_user = User.objects.get(pesel=pesel)
        self.assertTrue(user.is_superuser)
        self.assertEqual(requested_user.email, user.email)
        self.assertEqual(requested_user.phone, user.phone)
        self.assertEqual(requested_user, user)

    def test_create_user_extra_fields(self) -> None:
        email = "test3@com.com"
        name = "Adam"
        surname = "Nowak"
        user = User.objects.create_user(
            pesel="243123121",
            password="L^2NU4:8QE,$mUFC",
            email=email,
            phone="126456283",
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
        email = "test4@com.com"
        name = "Jan"
        surname = "Kowalski"
        user = User.objects.create_superuser(
            pesel="223123121",
            password="mn9bH>q@Bmd+r!6C",
            email=email,
            phone="123456283",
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
