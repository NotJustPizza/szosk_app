from django.core.exceptions import ValidationError
from .base import BaseTestCase


class ModelTestCase(BaseTestCase):
    def assertFieldRaises(self, obj, field_name: str, field_value) -> None:
        setattr(obj, field_name, field_value)
        self.assertRaises(ValidationError, obj.full_clean)
