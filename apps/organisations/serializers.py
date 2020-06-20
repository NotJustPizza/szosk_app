from rest_framework import serializers
from main.serializers import BaseModelSerializer
from main.models import User
from apps.locations.serializers import LocationSerializer
from .models import Organisation, UserOrganisation


class OrganisationSerializer(BaseModelSerializer):
    primary_location = LocationSerializer()

    class Meta:
        model = Organisation
        fields = [
            'uuid',
            'name',
            'default_billing',
            'primary_location',
            'is_active'
        ]
        action_fields = {
            'list': [
                'uuid',
                'name'
            ]
        }


class UserOrganisationSerializer(BaseModelSerializer):
    organisation = serializers.PrimaryKeyRelatedField(queryset=Organisation.objects.all())
    user = serializers.PrimaryKeyRelatedField(queryset=User.objects.all())

    class Meta:
        model = UserOrganisation
        fields = [
            'uuid',
            'organisation',
            'user',
            'is_owner',
            'is_instructor',
            'is_employee',
            'is_student',
            'is_active'
        ]
