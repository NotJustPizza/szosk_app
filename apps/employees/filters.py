from rest_framework_filters import FilterSet, filters
from .models import EmployeeProfile


class EmployeeProfileFilter(FilterSet):
    user = filters.UUIDFilter(field_name='user', distinct=True)
    organisation = filters.UUIDFilter(field_name='user__organisation', distinct=True)

    class Meta:
        model = EmployeeProfile
        fields = {
            'user': ['exact', 'in']
        }
