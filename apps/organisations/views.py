from rest_framework.permissions import AllowAny
from main.views import GuardedModelViewSet
from .serializers import OrganisationSerializer, UserOrganisationSerializer
from .filters import OrganisationFilter, UserOrganisationFilter
from .models import Organisation, UserOrganisation


class OrganisationViewSet(GuardedModelViewSet):
    model = Organisation
    queryset = Organisation.objects.none()
    serializer_class = OrganisationSerializer
    filter_class = OrganisationFilter
    permission_classes_by_action_overrides = {'list': (AllowAny,)}

    def get_queryset(self):
        return self.model.objects.filter(is_active=True)


class UserOrganisationViewSet(GuardedModelViewSet):
    model = UserOrganisation
    queryset = UserOrganisation.objects.none()
    serializer_class = UserOrganisationSerializer
    filter_class = UserOrganisationFilter

    def get_queryset(self):
        return self.model.objects.all().select_related('user__student') \
                   .prefetch_related('user__student__drive_set') \
                   .prefetch_related('user__student__billing_set')
