from django.test import TestCase as DjangoTestCase
from django.core.exceptions import ValidationError
from faker import Faker
from faker_e164.providers import E164Provider
from main.tests.fake import PasswordProvider, PeselProvider, NameProvider


class BaseTestCase(DjangoTestCase):
    fake = Faker()

    @classmethod
    def setUpClass(cls) -> None:
        # Add providers to our faker
        cls.fake.add_provider(E164Provider)
        cls.fake.add_provider(PasswordProvider)
        cls.fake.add_provider(PeselProvider)
        cls.fake.add_provider(NameProvider)
        super().setUpClass()


class ModelTestCase(BaseTestCase):
    def assertFieldRaises(self, obj, field_name: str, field_value) -> None:
        setattr(obj, field_name, field_value)
        self.assertRaises(ValidationError, obj.full_clean)
