from rest_framework import serializers
from main.serializers import BaseModelSerializer
from main.models import User
from apps.locations.serializers import LocationSerializer
from apps.categories.models import Category
from .models import Organisation, UserOrganisation


class OrganisationSerializer(BaseModelSerializer):
    primary_location = LocationSerializer()
    categories = serializers.PrimaryKeyRelatedField(
        write_only=True,
        many=True,
        queryset=Category.objects.filter(is_active=True)
    )

    class Meta:
        model = Organisation
        fields = [
            'uuid',
            'name',
            'default_billing',
            'primary_location',
            'categories',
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
