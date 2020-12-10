from rest_framework_filters import FilterSet, filters
from .models import Lecture, LectureTopic


class LectureFilter(FilterSet):
    organisation = filters.UUIDFilter(field_name='group__organisation', distinct=True)

    class Meta:
        model = Lecture
        fields = {
            'group': ['exact', 'in'],
            'instructor': ['exact', 'in'],
            'attendants': ['exact', 'in']
        }


class LectureTopicFilter(FilterSet):

    class Meta:
        model = LectureTopic
        fields = (
            'category',
        )
