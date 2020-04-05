from django.db import models
from main.models import BaseModel, User
from main import rules


class Organisation(BaseModel):
    name = models.CharField(max_length=255, unique=True)
    user = models.ManyToManyField(User, through='UserOrganisations')
    is_active = models.BooleanField(default=True)


class UserOrganisations(BaseModel):
    organisation = models.ForeignKey(Organisation, models.CASCADE)
    user = models.ForeignKey(User, models.CASCADE)
    is_owner = models.BooleanField(default=False)
    is_active = models.BooleanField(default=True)

    class Meta:
        db_table = "user_organisations"
