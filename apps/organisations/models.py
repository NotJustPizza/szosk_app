from django.db import models
from phonenumber_field.modelfields import PhoneNumberField
from main.models import BaseModel, User
from . import rules


class Days(models.IntegerChoices):
    SUNDAY = 0
    MONDAY = 1
    TUESDAY = 2
    WEDNESDAY = 3
    THURSDAY = 4
    FRIDAY = 5
    SATURDAY = 6


class Organisation(BaseModel):
    # TODO: Add NIP validator
    nip = models.CharField(max_length=10, unique=True)
    name = models.CharField(max_length=255, unique=True)
    email = models.EmailField(unique=True)
    phone = PhoneNumberField(unique=True)
    default_billing = models.PositiveSmallIntegerField()
    is_active = models.BooleanField(default=False)

    users = models.ManyToManyField(
        User,
        through='UserOrganisation',
        through_fields=('organisation', 'user'),
        related_name='user_organisation',
        related_query_name='organisation'
    )

    field_permissions = {
        # We need to allow access for users registering via form
        'default_billing': rules.is_not_authenticated | rules.is_self_or_superuser
    }


class OrganisationWorkDay(BaseModel):
    organisation = models.ForeignKey(Organisation, models.CASCADE, related_name='work_days')
    day = models.PositiveSmallIntegerField(choices=Days.choices)
    start_time = models.TimeField()
    end_time = models.TimeField()

    class Meta:
        unique_together = [('organisation', 'day')]
        db_table = "organisations_work_days"


class UserOrganisation(BaseModel):
    organisation = models.ForeignKey(Organisation, models.CASCADE)
    user = models.ForeignKey(User, models.CASCADE)
    is_owner = models.BooleanField(default=False)
    is_instructor = models.BooleanField(default=False)
    is_employee = models.BooleanField(default=False)
    is_student = models.BooleanField(default=False)
    is_active = models.BooleanField(default=True)

    class Meta:
        db_table = "organisations_user_organisation"


class UserOrganisationWorkDay(BaseModel):
    user_organisation = models.ForeignKey(UserOrganisation, models.CASCADE, related_name='work_days')
    day = models.PositiveSmallIntegerField(choices=Days.choices)
    start_time = models.TimeField()
    end_time = models.TimeField()

    class Meta:
        unique_together = [('user_organisation', 'day')]
        db_table = "organisations_user_organisation_work_days"
