from django.db import models
from apps.organisations.models import Organisation
from main.models import BaseModel


class VehicleCategory(BaseModel):
    name = models.CharField(max_length=255, unique=True)

    class Meta:
        verbose_name = 'category'
        verbose_name_plural = 'categories'
        ordering = ['name']


class Vehicle(BaseModel):
    organisation = models.ForeignKey(Organisation, models.CASCADE)
    name = models.CharField(max_length=64, unique=True)
    category = models.ForeignKey(VehicleCategory, models.CASCADE)

    class Meta:
        verbose_name = 'vehicle'
        verbose_name_plural = 'vehicles'
        ordering = ['name']
