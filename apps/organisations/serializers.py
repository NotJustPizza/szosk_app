import datetime
from django.db import transaction
from django.db.models import Sum
from rest_framework import serializers
from main.serializers import BaseModelSerializer
from main.models import User
from apps.locations.serializers import LocationSerializer
from apps.categories.models import Category
from apps.students.models import StudentProfile
from apps.drives.models import Drive
from apps.payments.models import Billing
from apps.locations.models import Location
from .models import Organisation, UserOrganisation


class OrganisationSerializer(BaseModelSerializer):
    primary_location = LocationSerializer(write_only=True)
    categories = serializers.PrimaryKeyRelatedField(
        many=True,
        queryset=Category.objects.filter(is_active=True)
    )
    #work_hours = serializers.ListField(
    #    child=serializers.DictField(
    #        child=serializers.CharField()
    #    )
    #)

    @transaction.atomic
    def create(self, validated_data):
        categories = validated_data.pop('categories')
        location_data = validated_data.pop('primary_location')
        organisation = super().create(validated_data)

        location = Location.objects.create(**location_data, organisation=organisation, is_primary=True)
        location.full_clean()
        location.save()

        for category in categories:
            organisation.categories.add(category)

        return organisation

    @transaction.atomic
    def update(self, instance, validated_data):
        categories = validated_data.pop('categories')
        location_data = validated_data.pop('primary_location')
        super().update(instance, validated_data)

        Location.objects.filter(organisation=instance, is_primary=True).update(**location_data)

        instance.categories.clear()

        for category in categories:
            instance.categories.add(category)

        return instance

    class Meta:
        model = Organisation
        fields = [
            'uuid',
            'nip',
            'name',
            'email',
            'phone',
            'default_billing',
            'is_active',
            'primary_location',
            'categories'
        ]
        action_fields = {
            'list': [
                'uuid',
                'name',
                'categories'
            ]
        }


class UserOrganisationSerializer(BaseModelSerializer):
    organisation = serializers.PrimaryKeyRelatedField(queryset=Organisation.objects.all())
    user = serializers.PrimaryKeyRelatedField(queryset=User.objects.all())
    drive_hours = serializers.SerializerMethodField()
    drive_hours_limit = serializers.SerializerMethodField()

    def get_drive_hours(self, obj):
        try:
            drives = Drive.objects.filter(organisation=obj.organisation, student=obj.user.student)
            td = datetime.timedelta(0)

            for drive in drives:
                td += drive.end_date - drive.start_date

            return td.seconds//3600
        except StudentProfile.DoesNotExist:
            return 0

    def get_drive_hours_limit(self, obj):
        try:
            limit = Billing.objects.filter(organisation=obj.organisation, student=obj.user.student) \
                .aggregate(Sum('drive_hours'))['drive_hours__sum']
        except StudentProfile.DoesNotExist:
            limit = 0

        if limit is None:
            return 0

        return limit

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
            'is_active',
            'drive_hours',
            'drive_hours_limit'
        ]
