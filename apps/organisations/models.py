from django.db import models
from main.models import BaseModel, User
from . import rules


class Organisation(BaseModel):
    name = models.CharField(max_length=255, unique=True)
    users = models.ManyToManyField(
        User,
        through='UserOrganisation',
        through_fields=('organisation', 'user'),
        related_name='user_organisation',
        related_query_name='organisation'
    )
    default_billing = models.PositiveSmallIntegerField()
    is_active = models.BooleanField(default=False)

    field_permissions = {
        # We need to allow access for users registering via form
        'default_billing': rules.is_not_authenticated | rules.is_self_or_superuser
    }


class UserOrganisation(BaseModel):
    organisation = models.ForeignKey(Organisation, models.CASCADE)
    user = models.ForeignKey(User, models.CASCADE)
    is_owner = models.BooleanField(default=False)
    is_instructor = models.BooleanField(default=False)
    is_employee = models.BooleanField(default=False)
    is_student = models.BooleanField(default=False)
    is_active = models.BooleanField(default=True)

    class Meta:
        db_table = "user_organisation"
