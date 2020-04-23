from django.db import models
from django.contrib.auth.base_user import AbstractBaseUser
from django.core.exceptions import ValidationError
from phonenumber_field.modelfields import PhoneNumberField
from uuid import uuid4, UUID
from rules.contrib.models import RulesModel
from . import rules
from .utils import datetime_tomorrow
from .managers import UserManager
from .permissions import ModelPermissionsMixin


class BaseModel(RulesModel):
    id = models.UUIDField(primary_key=True, default=uuid4, editable=False)

    @property
    def uuid(self) -> UUID:
        return self.id

    class Meta:
        default_permissions = ('view', 'add', 'change', 'delete')
        abstract = True


class User(AbstractBaseUser, ModelPermissionsMixin, BaseModel):
    def validate_pesel(value):
        if len(value) != 11:
            raise ValidationError('%(value)s length is not equal to 11')

        weights = [1, 3, 7, 9, 1, 3, 7, 9, 1, 3]
        checksum = 0

        for index, digit in enumerate(value):
            if index < 10:
                checksum += weights[index] * int(digit)
        checksum = (10 - (checksum % 10)) % 10

        if checksum != int(value[10]):
            raise ValidationError('%(value)s checksum is invalid')

    pesel = models.CharField(max_length=11, unique=True, validators=[validate_pesel])
    email = models.EmailField(unique=True)
    name = models.CharField(max_length=64)
    surname = models.CharField(max_length=64)
    phone = PhoneNumberField(blank=True, unique=True)
    password = models.CharField(max_length=255)
    is_active = models.BooleanField(default=True)
    is_staff = models.BooleanField(default=False)

    objects = UserManager()

    USERNAME_FIELD = 'pesel'
    REQUIRED_FIELDS = ['name', 'surname', 'password']

    class Meta:
        verbose_name = 'user'
        verbose_name_plural = 'users'
        ordering = ['surname', "name"]

        rules_permissions = {
            "view": rules.has_user_perm,
            "add": rules.has_user_perm,
            "change": rules.has_user_perm,
            "delete": rules.has_user_perm
        }

    def get_full_name(self) -> str:
        full_name = '%s %s' % (self.name, self.surname)
        return full_name.strip()

    def get_short_name(self) -> str:
        return self.name


class ResetToken(BaseModel):
    token = models.CharField(max_length=255, unique=True)
    valid_by = models.DateTimeField(default=datetime_tomorrow)
    user = models.ForeignKey(User, models.CASCADE, related_name='reset_tokens')

    class Meta:
        db_table = "reset_token"

        rules_permissions = {
            "view": rules.has_token_perm,
            "add": rules.has_token_perm,
            "change": rules.always_false,
            "delete": rules.has_token_perm
        }
