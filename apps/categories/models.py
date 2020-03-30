from django.db import models
from main.models import BaseModel, User
from main import rules
from apps.organisations.models import Organisation


class Category(BaseModel):
    name = models.CharField(max_length=4, unique=True)
    users = models.ManyToManyField(User, through='UserCategories')
    organisations = models.ManyToManyField(Organisation, through='OrganisationCategories')
    is_active = models.BooleanField(default=True)


class UserCategories(BaseModel):
    users = models.ForeignKey(User, models.CASCADE)
    category = models.ForeignKey(Category, models.CASCADE)
    is_active = models.BooleanField(default=True)

    class Meta:
        db_table = "user_categories"


class OrganisationCategories(BaseModel):
    organisation = models.ForeignKey(Organisation, models.CASCADE)
    category = models.ForeignKey(Category, models.CASCADE)
    is_active = models.BooleanField(default=True)

    class Meta:
        db_table = "organisation_categories"
