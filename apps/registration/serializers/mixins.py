from django.db import transaction
from rest_framework import serializers
from apps.organisations.models import Organisation, UserOrganisation


class UserOrganisationSerializerMixin:
    @transaction.atomic
    def create(self, validated_data):
        org_uuid = validated_data.pop('organisation_uuid')
        user = super().create(validated_data)

        try:
            organisation = Organisation.objects.get(id=org_uuid)
        except Organisation.DoesNotExist:
            raise serializers.ValidationError("Organisation doesn't exist")

        user_organisation = UserOrganisation.objects.create(
            user=user,
            organisation=organisation,
            is_owner=False,
            is_active=False
        )
        user_organisation.full_clean()
        user_organisation.save()

        return user
