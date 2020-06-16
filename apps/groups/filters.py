from rest_framework_filters import FilterSet, filters
from .models import LectureGroup


class LectureGroupFilter(FilterSet):
    student = filters.UUIDFilter(field_name='students', distinct=True)

    class Meta:
        model = LectureGroup
        fields = (
            'organisation',
            'category',
            'student',
            'is_active'
        )
