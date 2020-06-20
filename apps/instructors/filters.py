from rest_framework_filters import FilterSet, filters
from .models import InstructorProfile


class InstructorProfileFilter(FilterSet):
    user = filters.UUIDFilter(field_name='user', distinct=True)
    organisation = filters.UUIDFilter(field_name='employee__user__organisation', distinct=True)

    class Meta:
        model = InstructorProfile
        fields = {
            'user': ['exact', 'in']
        }
