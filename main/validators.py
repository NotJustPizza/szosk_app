from django.core.validators import ValidationError, RegexValidator
from django.utils.deconstruct import deconstructible
from django.utils.translation import gettext_lazy as _


@deconstructible
class PeselValidator:
    message = _('Enter a valid pesel.')
    code = 'invalid'

    def __init__(self, message=None, code=None):
        if message is not None:
            self.message = message
        if code is not None:
            self.code = code

    def __call__(self, value):
        if len(value) != 11:
            raise ValidationError(self.message, code=self.code)
        weights = [1, 3, 7, 9, 1, 3, 7, 9, 1, 3]
        checksum = 0

        for index, digit in enumerate(value):
            if not digit.isdigit():
                raise ValidationError(self.message, code=self.code)
            if index < 10:
                checksum += weights[index] * int(digit)

        if checksum == 0:
            raise ValidationError(self.message, code=self.code)

        checksum = (10 - (checksum % 10)) % 10

        if checksum != int(value[10]):
            raise ValidationError(self.message, code=self.code)

        return value


@deconstructible
class IRNValidator(RegexValidator):
    message = _('Enter a valid IRN.')
    regex = r'^[A-z]{2,3}[0-9]{4}$'

    # Removed regex overriding
    def __init__(self, message=None, code=None, inverse_match=None, flags=None):
        super().__init__(self.regex, message, code, inverse_match, flags)


class PKKalidator(RegexValidator):
    message = _('Enter a valid PKK.')
    regex = r'^[0-9]{20}$'

    # Removed regex overriding
    def __init__(self, message=None, code=None, inverse_match=None, flags=None):
        super().__init__(self.regex, message, code, inverse_match, flags)

