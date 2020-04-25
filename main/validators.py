from django.core.validators import ValidationError
from django.utils.deconstruct import deconstructible


@deconstructible
class PeselValidator:
    def __init__(self, message=None, code=None):
        if message is not None:
            self.message = message
        if code is not None:
            self.code = code

    def __call__(self, value):
        if len(value) != 11:
            raise ValidationError('length is not equal to 11')
        weights = [1, 3, 7, 9, 1, 3, 7, 9, 1, 3]
        checksum = 0

        for index, digit in enumerate(value):
            if not digit.isdigit():
                raise ValidationError('not a digit')
            if index < 10:
                checksum += weights[index] * int(digit)

        if checksum == 0:
            raise ValidationError('checksum is invalid')

        checksum = (10 - (checksum % 10)) % 10

        if checksum != int(value[10]):
            raise ValidationError('checksum is invalid')

        return value
