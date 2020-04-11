from django.test import TestCase
from django.core.exceptions import ValidationError
from faker import Faker
from faker_e164.providers import E164Provider
import random
import string
from .models import User

# Prepare faker that will provide data to our user
fake = Faker()
fake.add_provider(E164Provider)


def number_to_pesel(n):
    return str(n).zfill(11)


class UserTestCase(TestCase):
    users_count = 10

    @classmethod
    def setUpTestData(cls):
        for i in range(cls.users_count):
            pesel = number_to_pesel(i)
            name, surname = fake.name().split(maxsplit=1)
            password = str().join(random.choices(string.ascii_uppercase + string.digits, k=random.randint(6, 12)))

            user = User(
                pesel=pesel,
                email=fake.email(),
                name=name,
                surname=surname,
                phone=fake.e164()
            )

            user.set_password(password)
            user.full_clean()
            user.save()

    def get_random_user(self):
        pesel = number_to_pesel(random.randint(0, self.users_count-1))
        return User.objects.get(pesel=pesel)

    def assertFieldRaises(self, obj, field_name, field_value):
        setattr(obj, field_name, field_value)
        self.assertRaises(ValidationError, obj.full_clean)

    def assertUserFieldRaises(self, field_name, field_value):
        user = self.get_random_user()
        self.assertFieldRaises(user, field_name, field_value)

    def test_pesel_field(self):
        self.assertUserFieldRaises('pesel', 22133)
        self.assertUserFieldRaises('pesel', 'aaaaaaaaaaa')

    def test_email_field(self):
        # Base format
        self.assertUserFieldRaises('email', 2222)
        self.assertUserFieldRaises('email', 'test')
        self.assertUserFieldRaises('email', 'test@com')
        # Spaces
        self.assertUserFieldRaises('email', 'test @test.com')
        self.assertUserFieldRaises('email', ' test@test.com')
        self.assertUserFieldRaises('email', 'test@test.com ')
        # Special characters
        self.assertUserFieldRaises('email', 'test@tes%$t.com')
        self.assertUserFieldRaises('email', 'test@tes@t.com')

    def test_phone_field(self):
        self.assertUserFieldRaises('phone', 'test')
        self.assertUserFieldRaises('phone', '2222')

    def test_user_id_to_uuid(self):
        user = self.get_random_user()
        self.assertEqual(user.id, user.uuid)

