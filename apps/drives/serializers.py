from rest_framework import serializers
from rest_framework_nested.relations import NestedHyperlinkedIdentityField
from main.serializers import BaseNestedModelSerializer
from apps.organisations.models import Organisation
from apps.categories.models import Category
from apps.students.models import StudentProfile
from apps.instructors.models import InstructorProfile
from apps.vehicles.models import Vehicle
from .models import Drive


class OrganisationDriveSerializer(BaseNestedModelSerializer):
    organisation = serializers.PrimaryKeyRelatedField(queryset=Organisation.objects.all())
    instructor = serializers.PrimaryKeyRelatedField(queryset=InstructorProfile.objects.all())
    student = serializers.PrimaryKeyRelatedField(queryset=StudentProfile.objects.all())
    vehicle = serializers.PrimaryKeyRelatedField(queryset=Vehicle.objects.all())
    category = serializers.PrimaryKeyRelatedField(queryset=Category.objects.all())

    class Meta:
        model = Drive
        fields = [
            'uuid',
            'organisation',
            'instructor',
            'student',
            'vehicle',
            'category',
            'start_date',
            'end_date',
            'is_finalized'
        ]
