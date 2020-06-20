from django.db import models, transaction
from django_countries.fields import CountryField
from localflavor.pl.pl_voivodeships import VOIVODESHIP_CHOICES
from apps.organisations.models import Organisation
from main.models import BaseModel, User


class Location(BaseModel):
    address1 = models.CharField(max_length=255)
    address2 = models.CharField(max_length=255, blank=True, null=True)
    zip_code = models.CharField(max_length=5)
    voivodeship = models.CharField(max_length=32, choices=VOIVODESHIP_CHOICES)
    # Longest city is 85 chars long
    city = models.CharField(max_length=85)
    country = CountryField(default="PL")
    is_primary = models.BooleanField(default=True)
    # Many to one relations
    # TODO: Make sure that one (and only one) of those is always set
    user = models.ForeignKey(
        User,
        models.CASCADE,
        null=True,
        blank=True,
        related_name="user_locations"
    )
    organisation = models.ForeignKey(
        Organisation,
        models.CASCADE,
        null=True,
        blank=True,
        related_name="organisation_locations"
    )

    # Ensures only one address is primary
    def save(self, *args, **kwargs):
        if not self.is_primary:
            return super(Location, self).save(*args, **kwargs)
        with transaction.atomic():
            Location.objects.filter(
                user=self.user,
                organisation=self.organisation,
                is_primary=True
            ).update(is_primary=False)
            return super(Location, self).save(*args, **kwargs)

    class Meta:
        default_permissions = (
            'view_user',
            'add_user',
            'change_user',
            'delete_user',
            'view_organisation',
            'add_organisation',
            'change_organisation',
            'delete_organisation'
        )
