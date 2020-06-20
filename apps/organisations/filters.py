from rest_framework_filters import FilterSet, filters
from .models import Organisation, UserOrganisation


class OrganisationFilter(FilterSet):
    user = filters.UUIDFilter(field_name='users', distinct=True)

    class Meta:
        model = Organisation
        fields = ('is_active', 'user')


class UserOrganisationFilter(FilterSet):
    class Meta:
        model = UserOrganisation
        fields = ('organisation', 'user')
