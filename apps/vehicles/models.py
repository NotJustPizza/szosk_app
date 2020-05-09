from django.db import models
from apps.organisations.models import Organisation
from main.models import BaseModel


class Vehicle(BaseModel):
    organisation = models.ForeignKey(Organisation, models.CASCADE)
    name = models.CharField(max_length=64, unique=True)

    class Meta:
        ordering = ['name']
