from django.db import models
from django.contrib.auth.models import PermissionsMixin
from django.contrib.auth.base_user import AbstractBaseUser
from uuid import uuid4
from datetime import datetime, timedelta
from .managers import UserManager


class BaseModel(models.Model):
    id = models.UUIDField(primary_key=True, default=uuid4, editable=False)

    class Meta:
        abstract = True


class User(AbstractBaseUser, PermissionsMixin, BaseModel):
    pesel = models.CharField(max_length=11, unique=True)
    name = models.CharField(max_length=64)
    surname = models.CharField(max_length=64)
    phone = models.CharField(max_length=15)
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

    def get_full_name(self):
        full_name = '%s %s' % (self.name, self.surname)
        return full_name.strip()

    def get_short_name(self):
        return self.name


class PasswordResetToken(BaseModel):
    token = models.CharField(max_length=255, unique=True)
    valid_by = models.DateTimeField(default=datetime.now() + timedelta(days=1))
    user = models.ForeignKey(User, models.CASCADE, null=True, related_name='reset_tokens')


class Organisation(BaseModel):
    name = models.CharField(max_length=255, unique=True)
    is_active = models.BooleanField(default=True)


class Category(BaseModel):
    name = models.CharField(max_length=4, unique=True)


class OrganisationCategory(BaseModel):
    organisation = models.ForeignKey(Organisation, models.CASCADE, null=True, related_name='categories')
    category = models.ForeignKey(Category, models.CASCADE, null=True, related_name='organisations')
    is_active = models.BooleanField(default=True)
