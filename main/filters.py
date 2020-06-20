from django.db.models.constants import LOOKUP_SEP
from rest_framework_filters import FilterSet, filters
from .models import User


class UserFilter(FilterSet):
    has_student_profile = filters.BooleanFilter(field_name='student', method='has_profile')
    has_employee_profile = filters.BooleanFilter(field_name='employee', method='has_profile')
    has_instructor_profile = filters.BooleanFilter(field_name='employee__instructor', method='has_profile')

    def has_profile(self, qs, name, value):
        isnull = not value
        lookup_expr = LOOKUP_SEP.join([name, 'isnull'])

        return qs.filter(**{lookup_expr: isnull})

    class Meta:
        model = User
        fields = {
            'organisation': ['exact', 'in'],
            'pesel': ['exact'],
            'email': ['exact'],
            'is_active': ['exact']
        }
