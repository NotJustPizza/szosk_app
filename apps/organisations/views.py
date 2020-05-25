from django.db.models import QuerySet
from rest_framework.permissions import AllowAny, IsAuthenticated
from main.utils import swagger_fake_view_queryset_guard
from main.views import GuardedModelViewSet
from .serializers import OrganisationSerializer
from .models import Organisation


class OrganisationViewSet(GuardedModelViewSet):
    queryset = Organisation.objects.all()
    serializer_class = OrganisationSerializer
    permission_type_map_overrides = {'list': None}
    permission_classes_by_action_overrides = {'list': (AllowAny,)}


class UserOrganisationViewSet(OrganisationViewSet):
    permission_classes_by_action_overrides = {'list': (IsAuthenticated,)}

    @swagger_fake_view_queryset_guard
    def get_queryset(self) -> QuerySet:
        return Organisation.objects.filter(userorganisation__user=self.kwargs['user_pk'])
