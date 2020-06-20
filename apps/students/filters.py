from rest_framework_filters import FilterSet, filters
from .models import StudentProfile


class StudentProfileFilter(FilterSet):
    user = filters.UUIDFilter(field_name='user', distinct=True)
    organisation = filters.UUIDFilter(field_name='user__organisation', distinct=True)

    class Meta:
        model = StudentProfile
        fields = {
            'user': ['exact', 'in']
        }
