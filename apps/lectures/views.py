from django.db.models import Q
from main.views import GuardedModelViewSet
from apps.permissions.utils import create_allowed_organisations_subquery, create_owned_organisations_subquery
from .filters import LectureFilter, LectureTopicFilter
from .serializers import LectureSerializer, LectureTopicSerializer
from .models import Lecture, LectureTopic


class LectureViewSet(GuardedModelViewSet):
    model = Lecture
    queryset = Lecture.objects.none()
    serializer_class = LectureSerializer
    filter_class = LectureFilter

    def get_queryset(self):
        if self.request.user.is_superuser:
            queryset = self.model.objects.all()
        else:
            queryset = self.model.objects.filter(
                Q(attendants=self.student)
                | Q(group__organisation__in=create_allowed_organisations_subquery(self.employee, 'view_drive'))
                | Q(group__organisation__in=create_owned_organisations_subquery(self.request.user))
            )

        return queryset.prefetch_related('attendants')


class LectureTopicViewSet(GuardedModelViewSet):
    model = LectureTopic
    queryset = LectureTopic.objects.none()
    serializer_class = LectureTopicSerializer
    filter_class = LectureTopicFilter

    def get_queryset(self):
        return self.model.objects.all()
