from django.db.models import QuerySet
from rest_framework.viewsets import ModelViewSet
from rest_framework.authtoken.serializers import AuthTokenSerializer
from rest_framework.permissions import IsAuthenticated, AllowAny
from rest_framework.request import Request
from rest_framework.views import View
from knox.views import LoginView as KnoxLoginView
from .auth import custom_login
from .permissions import (
    PermissionViewSetMixin
)
from .models import User, ResetToken
from .serializers import (
    UserSerializer,
    ResetTokenSerializer
)


class LoginView(KnoxLoginView):
    """
    Login using JSON to get auth token
    """
    permission_classes = (AllowAny,)

    def post(self, request: Request, format=None) -> View:
        serializer = AuthTokenSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        user = serializer.validated_data['user']
        custom_login(request, user)
        return super(LoginView, self).post(request, format=None)


class GuardedModelViewSet(PermissionViewSetMixin, ModelViewSet):
    pass


class UserViewSet(GuardedModelViewSet):
    queryset = User.objects.all()
    serializer_class = UserSerializer
    permission_type_map_overrides = {'list': None}
    permission_classes_by_action_overrides = {'list': (IsAuthenticated,)}

    def get_queryset(self) -> QuerySet:
        user = self.request.user

        if user.is_superuser:
            return self.queryset

        return self.queryset.filter(id=user.id)


class UserResetTokenViewSet(GuardedModelViewSet):
    queryset = ResetToken.objects.all()
    serializer_class = ResetTokenSerializer
    permission_type_map_overrides = {'list': None}
    permission_classes_by_action_overrides = {'list': (IsAuthenticated,)}

    def get_queryset(self) -> QuerySet:
        return self.queryset.filter(user=self.kwargs['user_pk'])

