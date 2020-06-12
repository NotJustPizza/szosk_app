from rest_framework_filters import FilterSet, filters
from .models import Group


class GroupFilter(FilterSet):
    student = filters.UUIDFilter(field_name='students', distinct=True)

    class Meta:
        model = Group
        fields = (
            'organisation',
            'category',
            'student',
            'is_active'
        )
