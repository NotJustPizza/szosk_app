from rest_framework.permissions import AllowAny
from main.views import GuardedModelViewSet
from .serializers import OrganisationSerializer
from .models import Organisation


class OrganisationViewSet(GuardedModelViewSet):
    queryset = Organisation.objects.all()
    serializer_class = OrganisationSerializer
    permission_type_map_overrides = {'list': None}
    permission_classes_by_action_overrides = {'list': (AllowAny,)}
