from rest_framework import serializers
from main.serializers import BaseNestedModelSerializer
from main.models import User
from apps.organisations.models import Organisation
from .models import Location


class LocationSerializer(BaseNestedModelSerializer):
    user = serializers.PrimaryKeyRelatedField(required=False, queryset=User.objects.all())
    organisation = serializers.PrimaryKeyRelatedField(required=False, queryset=Organisation.objects.all())

    class Meta:
        model = Location
        fields = [
            'uuid',
            'address1',
            'address2',
            'zip_code',
            'voivodeship',
            'city',
            'country',
            'is_primary',
            'user',
            'organisation'
        ]
