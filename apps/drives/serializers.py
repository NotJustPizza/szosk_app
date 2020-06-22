from rest_framework import serializers
from main.serializers import BaseModelSerializer
from apps.organisations.models import Organisation
from apps.categories.models import Category
from apps.students.models import StudentProfile
from apps.instructors.models import InstructorProfile
from apps.vehicles.models import Vehicle, Trailer
from .models import Drive


class DriveSerializer(BaseModelSerializer):
    organisation = serializers.PrimaryKeyRelatedField(queryset=Organisation.objects.filter(is_active=True))
    instructor = serializers.PrimaryKeyRelatedField(queryset=InstructorProfile.objects.all())
    student = serializers.PrimaryKeyRelatedField(queryset=StudentProfile.objects.all())
    vehicle = serializers.PrimaryKeyRelatedField(queryset=Vehicle.objects.all(), required=False)
    trailers = serializers.PrimaryKeyRelatedField(queryset=Trailer.objects.all(), many=True, required=False)
    category = serializers.PrimaryKeyRelatedField(queryset=Category.objects.all())

    class Meta:
        model = Drive
        fields = [
            'uuid',
            'organisation',
            'instructor',
            'student',
            'vehicle',
            'trailers',
            'category',
            'start_date',
            'end_date',
            'is_approved',
            'is_finalized'
        ]
