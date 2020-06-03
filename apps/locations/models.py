from django.db import models
from django_countries.fields import CountryField
from localflavor.pl.pl_voivodeships import VOIVODESHIP_CHOICES
from main.models import BaseModel


class Location(BaseModel):
    address1 = models.CharField(max_length=255)
    address2 = models.CharField(max_length=255, blank=True, null=True)
    zip_code = models.CharField(max_length=5)
    voivodeship = models.CharField(max_length=32, choices=VOIVODESHIP_CHOICES)
    # Longest city is 85 chars long
    city = models.CharField(max_length=85)
    country = CountryField(default="PL")
