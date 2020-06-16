from rest_framework import serializers
from main.serializers import BaseModelSerializer
from apps.organisations.models import Organisation
from apps.categories.models import Category
from apps.students.models import StudentProfile
from .models import LectureGroup


class LectureGroupSerializer(BaseModelSerializer):
    organisation = serializers.PrimaryKeyRelatedField(queryset=Organisation.objects.all())
    category = serializers.PrimaryKeyRelatedField(queryset=Category.objects.all())
    students = serializers.PrimaryKeyRelatedField(queryset=StudentProfile.objects.all(), many=True, required=False)

    class Meta:
        model = LectureGroup
        fields = [
            'uuid',
            'name',
            'organisation',
            'category',
            'students',
            'is_active'
        ]
