from django.db import transaction, models
from rest_framework import serializers
from main.serializers import BaseModelSerializer
from apps.groups.models import LectureGroup
from apps.students.models import StudentProfile
from apps.instructors.models import InstructorProfile
from .models import Lecture, LectureTopic
from ..categories.models import Category


class LectureSerializer(BaseModelSerializer):
    group = serializers.PrimaryKeyRelatedField(queryset=LectureGroup.objects.filter(is_active=True))
    instructor = serializers.PrimaryKeyRelatedField(queryset=InstructorProfile.objects.all())
    attendants = serializers.PrimaryKeyRelatedField(queryset=StudentProfile.objects.all(), many=True, required=False)

    @transaction.atomic
    def create(self, validated_data):
        attendants = validated_data.pop('attendants')
        lecture = super().create(validated_data)

        lecture.attendants.add(*attendants)

        return lecture

    @transaction.atomic
    def update(self, instance, validated_data):
        attendants = validated_data.pop('attendants')
        super().update(instance, validated_data)

        instance.attendants.all().delete()
        instance.attendants.add(*attendants)

        return instance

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


class LectureTopicSerializer(BaseModelSerializer):
    name = models.CharField(max_length=4, unique=True)
    category = serializers.PrimaryKeyRelatedField(queryset=Category.objects.all())

    class Meta:
        model = LectureTopic
        fields = [
            'uuid',
            'name',
            'category',
        ]
