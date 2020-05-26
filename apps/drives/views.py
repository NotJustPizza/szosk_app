from main.utils import swagger_fake_view_queryset_guard
from main.views import GuardedModelViewSet
from .serializers import OrganisationDriveSerializer
from .models import Drive


class OrganisationDriveViewSet(GuardedModelViewSet):
    queryset = Drive.objects.none()
    serializer_class = OrganisationDriveSerializer

    def create(self, request, *args, **kwargs):
        request.data['organisation'] = self.kwargs['organisation_pk']
        return super().create(request, *args, **kwargs)

    @swagger_fake_view_queryset_guard
    def get_queryset(self):
        return Drive.objects.filter(organisation=self.kwargs['organisation_pk'])
