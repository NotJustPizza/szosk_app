from django.db.models import Q, QuerySet
from apps.permissions.utils import create_allowed_organisations_subquery, create_owned_organisations_subquery
from .. import serializers
from ..filters import UserFilter
from ..utils import swagger_fake_view_queryset_guard
from ..models import User, ResetToken
from .base import GuardedModelViewSet


class UserViewSet(GuardedModelViewSet):
    model = User
    queryset = User.objects.none()
    serializer_class = serializers.UserSerializer
    filter_class = UserFilter

    @swagger_fake_view_queryset_guard
    def get_queryset(self) -> QuerySet:
        if self.request.user.is_superuser:
            queryset = self.model.objects.all()
        else:
            queryset = self.model.objects.filter(
                Q(id=self.request.user.uuid)
                | Q(organisation__in=create_allowed_organisations_subquery(self.employee, 'view_user'))
                | Q(organisation__in=create_owned_organisations_subquery(self.request.user))
            )

        return queryset.select_related('student', 'employee') \
                       .prefetch_related('reset_tokens')


class UserResetTokenViewSet(GuardedModelViewSet):
    model = ResetToken
    queryset = ResetToken.objects.none()
    serializer_class = serializers.ResetTokenSerializer

    @swagger_fake_view_queryset_guard
    def get_queryset(self) -> QuerySet:
        return self.model.objects.filter(user=self.kwargs['user_pk'])
