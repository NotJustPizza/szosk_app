from django.contrib.auth.models import Permission, ContentType
from rest_framework import viewsets, permissions
from rest_framework.authtoken.serializers import AuthTokenSerializer
from knox.views import LoginView as KnoxLoginView
from .auth import custom_login
from .permissions import CustomAutoPermissionViewSetMixin, CustomObjectPermissions
from .models import User, PasswordResetToken
from .serializers import (
    PermissionSerializer,
    ContentTypeSerializer,
    UserSerializer,
    PasswordResetTokenSerializer
)
from rest_framework.permissions import IsAuthenticated


class LoginView(KnoxLoginView):
    permission_classes = (permissions.AllowAny,)

    def post(self, request, format=None):
        serializer = AuthTokenSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        user = serializer.validated_data['user']
        custom_login(request, user)
        return super(LoginView, self).post(request, format=None)


class BaseModelViewSet(CustomAutoPermissionViewSetMixin, viewsets.ModelViewSet):
    # Replace model perms by object only perms for all actions except "list"

    def get_permissions(self):
        if self.action != 'list':
            self.permission_classes = [IsAuthenticated, CustomObjectPermissions]
        return super().get_permissions()


class PermissionViewSet(viewsets.ModelViewSet):
    queryset = Permission.objects.all()
    serializer_class = PermissionSerializer


class ContentTypeViewSet(viewsets.ModelViewSet):
    queryset = ContentType.objects.all()
    serializer_class = ContentTypeSerializer


class UserViewSet(BaseModelViewSet):
    serializer_class = UserSerializer

    # TODO: This code makes no sense now, but I leave it as example
    def get_queryset(self):
        user = self.request.user
        if user.has_perm(User.get_perm('view')):
            queryset = User.objects.all()
        else:
            queryset = User.objects.filter(pesel=user.pesel)

        return queryset


class PasswordResetTokenViewSet(BaseModelViewSet):
    queryset = PasswordResetToken.objects.all()
    serializer_class = PasswordResetTokenSerializer

