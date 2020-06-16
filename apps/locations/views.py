from abc import ABCMeta
from django.db.models import Q
from main.utils import swagger_fake_view_queryset_guard
from main.views import GuardedModelViewSet
from apps.permissions.utils import create_allowed_organisations_subquery, create_owned_organisations_subquery
from .models import Location
from .serializers import LocationSerializer


class BaseLocationViewSet(GuardedModelViewSet, metaclass=ABCMeta):
    model = Location
    queryset = Location.objects.none()
    serializer_class = LocationSerializer


class UserLocationViewSet(BaseLocationViewSet):
    def create(self, request, *args, **kwargs):
        request.data['user'] = self.kwargs['user_pk']
        return super().create(request, *args, **kwargs)

    @swagger_fake_view_queryset_guard
    def get_queryset(self):
        if self.request.user.is_superuser:
            return self.model.objects.filter(user=self.kwargs['user_pk'])
        else:
            return self.model.objects.filter(
                Q(user=self.kwargs['user_pk']) & (
                    Q(user=self.request.user)
                    | Q(user__organisation__in=create_allowed_organisations_subquery(self.employee, 'view_user_location'))
                    | Q(user__organisation__in=create_owned_organisations_subquery(self.request.user))
                )
            )


class OrganisationLocationViewSet(BaseLocationViewSet):
    def create(self, request, *args, **kwargs):
        request.data['organisation'] = self.kwargs['organisation_pk']
        return super().create(request, *args, **kwargs)

    @swagger_fake_view_queryset_guard
    def get_queryset(self):
        if self.request.user.is_superuser:
            return self.model.objects.filter(organisation=self.kwargs['organisation_pk'])
        else:
            return self.model.objects.filter(
                Q(organisation=self.kwargs['organisation_pk']) & (
                    Q(organisation__in=create_allowed_organisations_subquery(self.employee, 'view_organisation_location'))
                    | Q(organisation__in=create_owned_organisations_subquery(self.request.user))
                )
            )
