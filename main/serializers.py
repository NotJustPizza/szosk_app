from rest_framework import serializers
from .models import User, PasswordResetToken


class BaseModelSerializer(serializers.HyperlinkedModelSerializer):
    __lookup_field = 'uuid'

    uuid = serializers.ReadOnlyField()

    # We need to pass lookup_field to HyperlinkedRelatedField, but we can't use:
    #   uuid = HyperlinkedRelatedField(lookup_field='uuid')
    # because it would require us to manually specify view_name in each subclass
    def build_url_field(self, field_name, model_class):
        field_class, field_kwargs = super().build_url_field(field_name, model_class)

        # Meta class from serializer is not propagated yet so I decided to use private attribute instead
        field_kwargs['lookup_field'] = self.__lookup_field

        return field_class, field_kwargs


class UserSerializer(BaseModelSerializer):
    pesel = serializers.ReadOnlyField()
    is_active = serializers.ReadOnlyField()

    class Meta:
        model = User
        fields = [
            'uuid',
            'url',
            'pesel',
            'name',
            'surname',
            'phone',
            'is_active'
        ]


class ResetTokenSerializer(BaseModelSerializer):
    valid_by = serializers.ReadOnlyField()
    user = serializers.HyperlinkedIdentityField(view_name='user-detail', read_only=True)

    class Meta:
        model = PasswordResetToken
        fields = [
            'uuid',
            'url',
            'valid_by',
            'user'
        ]


