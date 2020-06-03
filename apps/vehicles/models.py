from django.db import models
from apps.organisations.models import Organisation
from apps.categories.models import Category
from main.models import BaseModel


class Vehicle(BaseModel):
    name = models.CharField(max_length=64, unique=True)
    organisation = models.ForeignKey(Organisation, models.CASCADE)
    category = models.ForeignKey(Category, models.CASCADE)
    has_hook = models.BooleanField(default=True)
    is_active = models.BooleanField(default=True)

    class Meta:
        ordering = ['name']


class Trailer(BaseModel):
    name = models.CharField(max_length=64, unique=True)
    organisation = models.ForeignKey(Organisation, models.CASCADE)
    is_active = models.BooleanField(default=True)

    class Meta:
        ordering = ['name']
