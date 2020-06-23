from django.db.models import Q
from main.views import GuardedModelViewSet
from apps.permissions.utils import create_allowed_organisations_subquery, create_owned_organisations_subquery
from .serializers import DriveSerializer
from .models import Drive


class DriveViewSet(GuardedModelViewSet):
    model = Drive
    queryset = Drive.objects.none()
    serializer_class = DriveSerializer
    filterset_fields = ('organisation', 'instructor', 'student')

    def get_queryset(self):
        if self.request.user.is_superuser:
            queryset = self.model.objects.all()
        else:
            queryset = self.model.objects.filter(
                (Q(student__isnull=False) & Q(student=self.student))
                | Q(organisation__in=create_allowed_organisations_subquery(self.employee, 'view_drive'))
                | Q(organisation__in=create_owned_organisations_subquery(self.request.user))
            )

        return queryset.prefetch_related('trailers')
