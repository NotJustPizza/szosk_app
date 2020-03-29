from django.contrib.auth.models import Permission, ContentType
from rest_framework import viewsets, permissions
from rest_framework.authtoken.serializers import AuthTokenSerializer
from knox.views import LoginView as KnoxLoginView
from .auth import custom_login
from .permissions import CustomAutoPermissionViewSetMixin
from .models import User, PasswordResetToken
from .serializers import (
    PermissionSerializer,
    ContentTypeSerializer,
    UserSerializer,
    PasswordResetTokenSerializer
)


class LoginView(KnoxLoginView):
    permission_classes = (permissions.AllowAny,)

    def post(self, request, format=None):
        serializer = AuthTokenSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        user = serializer.validated_data['user']
        custom_login(request, user)
        return super(LoginView, self).post(request, format=None)


class BaseModelViewSet(CustomAutoPermissionViewSetMixin, viewsets.ModelViewSet):
    pass
    #permission_required = 'main.category_view'
    #permission_classes = (CustomObjectPermissions,)
    #filter_backends = (filters.DjangoObjectPermissionsFilter,)


class PermissionViewSet(viewsets.ModelViewSet):
    queryset = Permission.objects.all()
    serializer_class = PermissionSerializer


class ContentTypeViewSet(viewsets.ModelViewSet):
    queryset = ContentType.objects.all()
    serializer_class = ContentTypeSerializer


class UserViewSet(BaseModelViewSet):
    queryset = User.objects.all()
    serializer_class = UserSerializer

    def get_queryset(self):
        user = self.request.user
        if user.is_superuser:
            queryset = self.queryset
        else:
            queryset = User.objects.filter(pesel=user.pesel)

        return queryset


class PasswordResetTokenViewSet(BaseModelViewSet):
    queryset = PasswordResetToken.objects.all()
    serializer_class = PasswordResetTokenSerializer

