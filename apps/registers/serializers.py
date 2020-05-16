from rest_framework import serializers
from main.serializers import UserPasswordSerializerMixin, BaseModelSerializer
from main.models import User
from apps.organisations.models import Organisation, UserOrganisation
from apps.organisations.serializers import OrganisationSerializer
from apps.students.models import StudentProfile


class RegisterStudentSerializer(UserPasswordSerializerMixin, BaseModelSerializer):
    password = serializers.CharField(write_only=True)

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
            'password'
        ]


class RegisterOwnerSerializer(UserPasswordSerializerMixin, BaseModelSerializer):
    password = serializers.CharField(write_only=True)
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
