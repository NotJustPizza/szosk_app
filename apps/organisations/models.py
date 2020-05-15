from django.db import models
from main.models import BaseModel, User


class Organisation(BaseModel):
    name = models.CharField(max_length=255, unique=True)
    users = models.ManyToManyField(
        User,
        through='UserOrganisations',
        through_fields=('organisation', 'user'),
        related_name='user_organisations',
        related_query_name='organisation'
    )
    default_billing = models.PositiveSmallIntegerField()
    is_active = models.BooleanField(default=True)


class UserOrganisations(BaseModel):
    organisation = models.ForeignKey(Organisation, models.CASCADE)
    user = models.ForeignKey(User, models.CASCADE)
    is_owner = models.BooleanField(default=False)
    is_active = models.BooleanField(default=True)

    class Meta:
        db_table = "user_organisations"
