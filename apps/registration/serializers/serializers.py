from django.db import transaction
from rest_framework import serializers
from main.serializers import UserPasswordSerializerMixin, BaseModelSerializer
from main.models import User
from main.validators import PKKalidator, IRNValidator
from apps.categories.models import Category
from apps.organisations.models import Organisation, UserOrganisation
from apps.organisations.serializers import OrganisationSerializer
from apps.locations.models import Location
from apps.locations.serializers import LocationSerializer
from apps.students.models import StudentProfile
from apps.employees.models import EmployeeProfile
from apps.instructors.models import InstructorProfile
from .base import BaseProfileSerializer


class RegisterStudentSerializer(BaseProfileSerializer):
    pkk = serializers.CharField(min_length=20, max_length=20, write_only=True, validators=[PKKalidator()])
    password = serializers.CharField(write_only=True)
    organisation = serializers.UUIDField(write_only=True)
    location = LocationSerializer(write_only=True)

    @transaction.atomic
    def create(self, validated_data):
        pkk = validated_data.pop('pkk')
        loc_data = validated_data.pop('location')
        user = super().create(validated_data)

        profile = StudentProfile(user=user, pkk=pkk)
        profile.created_by = user
        profile.full_clean()
        profile.save()

        location = Location.objects.create(**loc_data, user=profile.user, is_primary=True)
        location.created_by = user
        location.full_clean()
        location.save()

        return user

    class Meta:
        model = User
        fields = [
            'uuid',
            'pkk',
            'pesel',
            'name',
            'surname',
            'email',
            'phone',
            'password',
            'organisation',
            'location'
        ]


class RegisterEmployeeSerializer(BaseProfileSerializer):
    position = serializers.CharField(write_only=True)
    password = serializers.CharField(write_only=True)
    organisation = serializers.UUIDField(write_only=True)

    @transaction.atomic
    def create(self, validated_data):
        position = validated_data.pop('position')
        user = super().create(validated_data)

        profile = EmployeeProfile(user=user, position=position)
        profile.created_by = user
        profile.full_clean()
        profile.save()

        return user

    class Meta:
        model = User
        fields = [
            'uuid',
            'pesel',
            'name',
            'surname',
            'email',
            'phone',
            'position',
            'password',
            'organisation'
        ]


class RegisterInstructorSerializer(RegisterEmployeeSerializer):
    irn = serializers.CharField(min_length=6, max_length=7, write_only=True, validators=[IRNValidator()])
    position = serializers.CharField(write_only=True)
    password = serializers.CharField(write_only=True)
    organisation = serializers.UUIDField(write_only=True)
    categories = serializers.PrimaryKeyRelatedField(
        write_only=True,
        many=True,
        queryset=Category.objects.filter(is_active=True)
    )

    @transaction.atomic
    def create(self, validated_data):
        irn = validated_data.pop('irn')
        categories = validated_data.pop('categories')
        user = super().create(validated_data)

        profile = InstructorProfile(employee=user.employee, irn=irn)
        profile.created_by = user
        profile.full_clean()
        profile.save()

        for category in categories:
            profile.category_set.add(category)

        return user

    class Meta:
        model = User
        fields = [
            'uuid',
            'pesel',
            'irn',
            'name',
            'surname',
            'email',
            'phone',
            'position',
            'password',
            'organisation',
            'categories'
        ]


class RegisterOwnerSerializer(UserPasswordSerializerMixin, BaseModelSerializer):
    organisation = OrganisationSerializer()

    @transaction.atomic
    def create(self, validated_data):
        user = super().create(validated_data)
        # OrganisationSerializer breaks when w remove original data
        org_data = validated_data['organisation'].copy()
        loc_data = org_data.pop('primary_location')
        categories = org_data.pop('categories')

        organisation = Organisation.objects.create(**org_data)
        organisation.created_by = user
        organisation.full_clean()
        organisation.save()

        for category in categories:
            organisation.category_set.add(category)

        location = Location.objects.create(**loc_data, organisation=organisation, is_primary=True)
        location.created_by = user
        location.full_clean()
        location.save()

        user_organisation = UserOrganisation.objects.create(
            user=user,
            organisation=organisation,
            is_owner=True,
            is_active=True
        )
        user_organisation.full_clean()
        user_organisation.save()

        return user

    class Meta:
        model = User
        fields = [
            'uuid',
            'pesel',
            'name',
            'surname',
            'email',
            'phone',
            'password',
            'organisation'
        ]
