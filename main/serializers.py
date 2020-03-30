from rest_framework import serializers
from .models import User, PasswordResetToken


class BaseModelSerializer(serializers.HyperlinkedModelSerializer):
    id = serializers.ReadOnlyField()


class UserSerializer(BaseModelSerializer):
    class Meta:
        model = User
        fields = '__all__'


class PasswordResetTokenSerializer(BaseModelSerializer):
    class Meta:
        model = PasswordResetToken
        fields = '__all__'


