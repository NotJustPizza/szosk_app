from django.db import models
from main.models import BaseModel, User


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


class UserOrganisation(BaseModel):
    organisation = models.ForeignKey(Organisation, models.CASCADE)
    user = models.ForeignKey(User, models.CASCADE)
    is_owner = models.BooleanField(default=False)
    is_active = models.BooleanField(default=True)

    class Meta:
        db_table = "user_organisation"
