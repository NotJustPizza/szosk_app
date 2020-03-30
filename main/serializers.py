from django.contrib.auth.models import Permission, ContentType
from rest_framework import serializers
from .models import User, PasswordResetToken


class BaseModelSerializer(serializers.HyperlinkedModelSerializer):
    id = serializers.ReadOnlyField()


class PermissionSerializer(BaseModelSerializer):
    class Meta:
        model = Permission
        fields = '__all__'


class ContentTypeSerializer(BaseModelSerializer):
    class Meta:
        model = ContentType
        fields = '__all__'


class UserSerializer(BaseModelSerializer):
    class Meta:
        model = User
        fields = '__all__'


class PasswordResetTokenSerializer(BaseModelSerializer):
    class Meta:
        model = PasswordResetToken
        fields = '__all__'


