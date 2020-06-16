from uuid import uuid4, UUID
from rules.contrib.models import RulesModel
from django.db import models
from django.contrib.auth.base_user import AbstractBaseUser
from django_currentuser.db.models import CurrentUserField
from phonenumber_field.modelfields import PhoneNumberField
from field_permissions.models import FieldPermissionModelMixin
from apps.permissions.mixins import ModelPermissionsMixin
from . import rules
from .utils import datetime_tomorrow
from .managers import UserManager
from .validators import PeselValidator


class BaseModel(FieldPermissionModelMixin, RulesModel):
    id = models.UUIDField(editable=False, primary_key=True, default=uuid4)
    created_by = CurrentUserField(
        editable=False,
        on_delete=models.SET_NULL,
        # Disable backward relationship
        related_name="+"
    )
    created_at = models.DateTimeField(editable=False, auto_now_add=True)

    @property
    def uuid(self) -> UUID:
        return self.id

    def formatted_date(self, field):
        return getattr(self, field).isoformat()[:-6] + 'Z'

    class Meta:
        default_permissions = ('view', 'add', 'change', 'delete')
        abstract = True


class User(AbstractBaseUser, ModelPermissionsMixin, BaseModel):
    pesel = models.CharField(max_length=11, unique=True, validators=[PeselValidator()])
    email = models.EmailField(unique=True)
    name = models.CharField(max_length=64)
    surname = models.CharField(max_length=64)
    phone = PhoneNumberField(blank=True, unique=True)
    password = models.CharField(max_length=255)
    is_active = models.BooleanField(default=False)
    is_staff = models.BooleanField(default=False)


    field_permissions = {
        # We need to allow access for users registering via form
        'pesel': rules.is_not_authenticated | rules.is_self_or_superuser
    }

    objects = UserManager()

    USERNAME_FIELD = 'pesel'
    REQUIRED_FIELDS = ['name', 'surname', 'password', 'email']

    class Meta:
        ordering = ['surname', "name"]

        rules_permissions = {
            "view": rules.is_self_or_superuser,
            "add": rules.is_self_or_superuser,
            "change": rules.is_self_or_superuser,
            "delete": rules.is_self_or_superuser
        }

    def get_full_name(self) -> str:
        full_name = '%s %s' % (self.name, self.surname)
        return full_name.strip()

    def get_short_name(self) -> str:
        return self.name

    def __str__(self):
        return self.name + ' ' + self.surname + ' | ' + self.pesel


class ResetToken(BaseModel):
    # It needs to be different from uuid in order to hide it in resources
    token = models.UUIDField(editable=False, unique=True, default=uuid4)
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
