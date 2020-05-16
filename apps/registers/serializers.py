from rest_framework import serializers
from main.serializers import UserPasswordSerializerMixin, BaseModelSerializer
from main.models import User
from apps.organisations.models import Organisation, UserOrganisation
from apps.organisations.serializers import OrganisationSerializer
from apps.students.models import StudentProfile
from apps.employees.models import EmployeeProfile
from apps.instructors.models import InstructorProfile


class UserOrganisationSerializerMixin:
    def create(self, validated_data):
        org_uuid = validated_data.pop('organisation_uuid')
        user = super().create(validated_data)

        organisation = Organisation.objects.get(id=org_uuid)

        user_organisation = UserOrganisation.objects.create(
            user=user,
            organisation=organisation,
            is_owner=False,
            is_active=False
        )
        user_organisation.full_clean()
        user_organisation.save()

        return user


class BaseProfileSerializer(UserPasswordSerializerMixin, UserOrganisationSerializerMixin, BaseModelSerializer):
    pass


class RegisterStudentSerializer(BaseProfileSerializer):
    password = serializers.CharField(write_only=True)
    organisation_uuid = serializers.UUIDField(write_only=True)

    class Meta:
        model = StudentProfile
        fields = [
            'uuid',
            'pkk',
            'pesel',
            'name',
            'surname',
            'email',
            'phone',
            'password',
            'organisation_uuid'
        ]


class RegisterEmployeeSerializer(BaseProfileSerializer):
    password = serializers.CharField(write_only=True)
    organisation_uuid = serializers.UUIDField(write_only=True)

    class Meta:
        model = EmployeeProfile
        fields = [
            'uuid',
            'pesel',
            'name',
            'surname',
            'email',
            'phone',
            'position',
            'password',
            'organisation_uuid'
        ]


class RegisterInstructorSerializer(BaseProfileSerializer):
    password = serializers.CharField(write_only=True)
    organisation_uuid = serializers.UUIDField(write_only=True)

    class Meta:
        model = InstructorProfile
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
            'organisation_uuid'
        ]


class RegisterOwnerSerializer(UserPasswordSerializerMixin, BaseModelSerializer):
    organisation = OrganisationSerializer()

    def create(self, validated_data):
        user = super().create(validated_data)
        org_data = validated_data.pop('organisation')

        organisation = Organisation.objects.create(**org_data)
        organisation.created_by = user
        organisation.full_clean()
        organisation.save()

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
