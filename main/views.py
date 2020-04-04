from django.db.models import QuerySet
from rest_framework import viewsets, permissions
from rest_framework.authtoken.serializers import AuthTokenSerializer
from rest_framework.permissions import IsAuthenticated
from rest_framework.request import Request
from rest_framework.views import View
from knox.views import LoginView as KnoxLoginView
from .auth import custom_login
from .permissions import CustomAutoPermissionViewSetMixin, CustomObjectPermissions
from .models import User, PasswordResetToken
from .serializers import (
    UserSerializer,
    ResetTokenSerializer
)


class LoginView(KnoxLoginView):
    permission_classes = (permissions.AllowAny,)

    def post(self, request: Request, format=None) -> View:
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


class UserViewSet(BaseModelViewSet):
    serializer_class = UserSerializer

    # TODO: This code makes no sense now, but I leave it as example
    def get_queryset(self) -> QuerySet:
        user = self.request.user
        if user.has_perm(User.get_perm('view')):
            queryset = User.objects.all()
        else:
            queryset = User.objects.filter(pesel=user.pesel)

        return queryset


class UserResetTokenViewSet(BaseModelViewSet):
    queryset = PasswordResetToken.objects.all()
    serializer_class = ResetTokenSerializer

    #def get_queryset(self):
        #return PasswordResetToken.objects.all()


