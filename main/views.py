from django.contrib.auth.models import Permission, ContentType
from rest_framework import viewsets
from rest_framework_guardian import filters
from .models import User
from .serializers import PermissionSerializer, ContentTypeSerializer, UserSerializer
from .permissions import CustomObjectPermissions


class BaseModelViewSet(viewsets.ModelViewSet):
    permission_classes = (CustomObjectPermissions,)
    filter_backends = (filters.DjangoObjectPermissionsFilter,)


class PermissionViewSet(BaseModelViewSet):
    queryset = Permission.objects.all()
    serializer_class = PermissionSerializer


class ContentTypeViewSet(BaseModelViewSet):
    queryset = ContentType.objects.all()
    serializer_class = ContentTypeSerializer


class UserViewSet(BaseModelViewSet):
    queryset = User.objects.all()
    serializer_class = UserSerializer
