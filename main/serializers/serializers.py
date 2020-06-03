from rest_framework import serializers
from rest_framework.authtoken.serializers import AuthTokenSerializer
from ..models import  User, ResetToken
from ..validators import PeselValidator
from .base import BaseModelSerializer, BaseNestedModelSerializer


# Used by Swagger
class AuthTokenRequestSerializer(AuthTokenSerializer):
    pass


# Used by Swagger
class AuthTokenResponseSerializer(serializers.Serializer):
    user = serializers.UUIDField()
    expiry = serializers.DateTimeField()
    token = serializers.CharField(max_length=64, min_length=64)


class ResetPasswordSerializer(serializers.Serializer):
    email = serializers.EmailField(write_only=True, required=False)
    pesel = serializers.CharField(write_only=True, required=False, validators=[PeselValidator()])


class NewPasswordSerializer(serializers.Serializer):
    password = serializers.CharField(write_only=True)


class ResetTokenSerializer(BaseNestedModelSerializer):
    parent_lookup_kwargs = {
        'user_pk': 'user__id'
    }
    valid_by = serializers.ReadOnlyField()

    class Meta:
        model = ResetToken
        fields = [
            'uuid',
            'url',
            'valid_by',
            'user'
        ]


class UserSerializer(BaseModelSerializer):
    is_active = serializers.ReadOnlyField()
    reset_tokens = ResetTokenSerializer(many=True, read_only=True)

    class Meta:
        model = User
        fields = [
            'uuid',
            'url',
            'pesel',
            'name',
            'surname',
            'email',
            'phone',
            'is_active',
            'reset_tokens'
        ]
