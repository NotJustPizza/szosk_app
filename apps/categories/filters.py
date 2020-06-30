from rest_framework_filters import FilterSet, filters
from .models import Category


class CategoryFilter(FilterSet):
    organisation = filters.UUIDFilter(field_name='organisations', distinct=True)
    instructor = filters.UUIDFilter(field_name='instructors', distinct=True)
    vehicle = filters.UUIDFilter(field_name='vehicle__set', distinct=True)
    trailer = filters.UUIDFilter(field_name='trailers', distinct=True)

    class Meta:
        model = Category
        fields = (
            'name',
            'organisation',
            'instructor',
            'vehicle',
            'trailer'
        )
