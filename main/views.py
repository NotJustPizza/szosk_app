from django.db.models import QuerySet
from rest_framework.viewsets import ModelViewSet
from rest_framework.permissions import IsAuthenticated, AllowAny
from rest_framework.request import Request
from rest_framework.views import View
from knox.views import LoginView as KnoxLoginView
from drf_yasg.utils import swagger_auto_schema
from .utils import swagger_fake_view_queryset_guard
from .auth import custom_login
from .permissions import (
    PermissionViewSetMixin
)
from .models import User, ResetToken
from .serializers import (
    UserSerializer,
    ResetTokenSerializer,
    AuthTokenRequestSerializer,
    AuthTokenResponseSerializer,
)


class LoginView(KnoxLoginView):
    """
    Login using JSON to get auth token
    """
    permission_classes = (AllowAny,)

    @swagger_auto_schema(
        request_body=AuthTokenRequestSerializer,
        responses={
            200: AuthTokenResponseSerializer,
            400: 'Unable to login. Check credentials.',
            403: 'Maximum amount of tokens allowed per user exceeded.'
        }
    )
    def post(self, request: Request, format=None) -> View:
        serializer = AuthTokenRequestSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        user = serializer.validated_data['user']
        custom_login(request, user)
        return super(LoginView, self).post(request, format=None)


class GuardedModelViewSet(PermissionViewSetMixin, ModelViewSet):
    # Disabled trace and options
    http_method_names = ['get', 'head', 'post', 'put', 'patch', 'delete']

    def __init__(self, *args, **kwargs):
        # Fixes errors from Swagger not setting self.kwargs
        self.get_queryset = swagger_fake_view_queryset_guard(self.get_queryset)
        super().__init__(*args, **kwargs)


class UserViewSet(GuardedModelViewSet):
    queryset = User.objects.none()
    serializer_class = UserSerializer
    permission_type_map_overrides = {'list': None}
    permission_classes_by_action_overrides = {'list': (IsAuthenticated,)}

    def get_queryset(self) -> QuerySet:
        user = self.request.user

        if user.is_superuser:
            return User.objects.all()

        return User.objects.filter(id=user.id)


class OrganisationUserViewSet(UserViewSet):
    def get_queryset(self) -> QuerySet:
        return User.objects.filter(user_organisation__organisation=self.kwargs['organisation_pk'])


class UserResetTokenViewSet(GuardedModelViewSet):
    queryset = ResetToken.objects.none()
    serializer_class = ResetTokenSerializer
    permission_type_map_overrides = {'list': None}
    permission_classes_by_action_overrides = {'list': (IsAuthenticated,)}

    def get_queryset(self) -> QuerySet:
        return ResetToken.objects.filter(user=self.kwargs['user_pk'])
