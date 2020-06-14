from django.db.models import Q
from main.views import GuardedModelViewSet
from apps.permissions.utils import create_allowed_organisations_subquery, create_owned_organisations_subquery
from .serializers import LectureGroupSerializer
from .filters import LectureGroupFilter
from .models import LectureGroup


class LectureGroupViewSet(GuardedModelViewSet):
    model = LectureGroup
    queryset = LectureGroup.objects.none()
    serializer_class = LectureGroupSerializer
    filter_class = LectureGroupFilter

    def get_queryset(self):
        if self.request.user.is_superuser:
            return self.model.objects.all()
        else:
            return self.model.objects.filter(
                (Q(students=self.student))
                | (Q(organisation__in=create_allowed_organisations_subquery(self.employee, 'view_lecturegroup')))
                | (Q(organisation__in=create_owned_organisations_subquery(self.request.user)))
            )
