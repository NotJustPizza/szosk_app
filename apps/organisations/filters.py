from rest_framework_filters import FilterSet, filters
from .models import Organisation


class OrganisationFilter(FilterSet):
    user = filters.UUIDFilter(field_name='users', distinct=True)

    #users = filters.BaseInFilter()

    class Meta:
        model = Organisation
        fields = ('is_active', 'user')
