from django.db import transaction
from rest_framework import serializers
from main.serializers import BaseModelSerializer
from apps.groups.models import LectureGroup
from apps.students.models import StudentProfile
from apps.instructors.models import InstructorProfile
from .models import Lecture


class LectureSerializer(BaseModelSerializer):
    group = serializers.PrimaryKeyRelatedField(queryset=LectureGroup.objects.filter(is_active=True))
    instructor = serializers.PrimaryKeyRelatedField(queryset=InstructorProfile.objects.all())
    attendants = serializers.PrimaryKeyRelatedField(queryset=StudentProfile.objects.all(), many=True, required=False)

    @transaction.atomic
    def create(self, validated_data):
        attendants = validated_data.pop('attendants')
        lecture = super().create(validated_data)

        for attendant in attendants:
            lecture.attendants.add(attendant)

        return lecture

    class Meta:
        model = Lecture
        fields = [
            'uuid',
            'name',
            'group',
            'instructor',
            'attendants',
            'start_date',
            'end_date',
            'is_finalized'
        ]
