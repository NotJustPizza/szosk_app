from rest_framework.permissions import AllowAny
from main.views import GuardedModelViewSet
from .serializers import OrganisationSerializer
from .filters import OrganisationFilter
from .models import Organisation


class OrganisationViewSet(GuardedModelViewSet):
    queryset = Organisation.objects.all()
    serializer_class = OrganisationSerializer
    filter_class = OrganisationFilter
    permission_classes_by_action_overrides = {'list': (AllowAny,)}

    def get_queryset(self):
        return Organisation.objects.all()
