import datetime
from django.db import transaction
from django.db.models import Sum
from rest_framework import serializers
from main.models import User
from main.serializers import BaseModelSerializer
from apps.locations.serializers import LocationSerializer
from apps.categories.models import Category
from apps.students.models import StudentProfile
from apps.drives.models import Drive
from apps.payments.models import Billing
from apps.locations.models import Location
from .models import Organisation, UserOrganisation, OrganisationWorkDay, UserOrganisationWorkDay


class OrganisationWorkDaySerializer(BaseModelSerializer):
    class Meta:
        model = OrganisationWorkDay
        fields = [
            'day',
            'start_time',
            'end_time'
        ]


class OrganisationSerializer(BaseModelSerializer):
    primary_location = LocationSerializer(write_only=True)
    categories = serializers.PrimaryKeyRelatedField(
        many=True,
        queryset=Category.objects.filter(is_active=True)
    )
    work_days = OrganisationWorkDaySerializer(many=True)
    users_count = serializers.SerializerMethodField()

    @transaction.atomic
    def create(self, validated_data):
        work_days_data = validated_data.pop('work_days')
        categories = validated_data.pop('categories')
        location_data = validated_data.pop('primary_location')
        organisation = super().create(validated_data)

        location = Location.objects.create(**location_data, organisation=organisation, is_primary=True)
        location.full_clean()
        location.save()

        for work_day_data in work_days_data:
            work_day = OrganisationWorkDay.objects.create(**work_day_data, organisation=organisation)
            work_day.full_clean()
            work_day.save()
            organisation.work_days.add(work_day)

        for category in categories:
            organisation.categories.add(category)

        return organisation

    @transaction.atomic
    def update(self, instance, validated_data):
        work_days_data = validated_data.pop('work_days')
        categories = validated_data.pop('categories')
        location_data = validated_data.pop('primary_location')
        super().update(instance, validated_data)

        Location.objects.filter(organisation=instance, is_primary=True).update(**location_data)

        instance.work_days.clear()

        for work_day_data in work_days_data:
            work_day = OrganisationWorkDay.objects.create(**work_day_data, organisation=instance)
            work_day.full_clean()
            work_day.save()
            instance.work_days.add(work_day)

        instance.categories.clear()

        for category in categories:
            instance.categories.add(category)

        return instance

    def get_users_count(self, obj):
        try:
            return User.objects.filter(organisation=obj).count()
        except StudentProfile.DoesNotExist:
            return 0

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
            'categories',
            'work_days',
            'users_count'
        ]
        action_fields = {
            'list': [
                'uuid',
                'name',
                'categories'
            ]
        }


class UserOrganisationWorkDaySerializer(BaseModelSerializer):
    class Meta:
        model = OrganisationWorkDay
        fields = [
            'day',
            'start_time',
            'end_time'
        ]


class UserOrganisationSerializer(BaseModelSerializer):
    organisation = serializers.PrimaryKeyRelatedField(queryset=Organisation.objects.filter(is_active=True))
    user = serializers.PrimaryKeyRelatedField(queryset=User.objects.filter(is_active=True))
    drive_hours = serializers.SerializerMethodField()
    drive_hours_limit = serializers.SerializerMethodField()
    work_days = UserOrganisationWorkDaySerializer(many=True)

    @transaction.atomic
    def create(self, validated_data):
        work_days_data = validated_data.pop('work_days')
        user_organisation = super().create(validated_data)

        for work_day_data in work_days_data:
            work_day = UserOrganisationWorkDay.objects.create(**work_day_data, user_organisation=user_organisation)
            work_day.full_clean()
            work_day.save()
            user_organisation.work_days.add(work_day)

        return user_organisation

    @transaction.atomic
    def update(self, instance, validated_data):
        work_days_data = validated_data.pop('work_days')
        super().update(instance, validated_data)

        instance.work_days.all().delete()

        for work_day_data in work_days_data:
            work_day = UserOrganisationWorkDay.objects.create(**work_day_data, user_organisation=instance)
            work_day.full_clean()
            work_day.save()
            instance.work_days.add(work_day)

        return instance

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
            'drive_hours_limit',
            'work_days'
        ]
