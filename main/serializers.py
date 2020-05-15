from rest_framework import serializers
from rest_framework.authtoken.serializers import AuthTokenSerializer
from rest_framework_nested import serializers as nested_serializers
from field_permissions.api.rest_framework import FieldPermissionSerializerMixin
from .models import User, ResetToken


class UserPasswordSerializerMixin:
    def create(self, validated_data):
        user = super().create(validated_data)
        user.set_password(validated_data['password'])
        user.full_clean()
        user.save()
        return user

    def update(self, instance, validated_data):
        user = super().update(instance, validated_data)
        try:
            user.set_password(validated_data['password'])
            user.full_clean()
            user.save()
        except KeyError:
            pass
        return user


# Used by Swagger
class AuthTokenRequestSerializer(AuthTokenSerializer):
    pass


# Used by Swagger
class AuthTokenResponseSerializer(serializers.Serializer):
    expiry = serializers.DateTimeField()
    token = serializers.CharField(max_length=64, min_length=64)


class BaseModelSerializer(FieldPermissionSerializerMixin, serializers.HyperlinkedModelSerializer):
    uuid = serializers.ReadOnlyField()


class BaseNestedModelSerializer(FieldPermissionSerializerMixin, nested_serializers.NestedHyperlinkedModelSerializer):
    uuid = serializers.ReadOnlyField()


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
