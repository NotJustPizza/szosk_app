from main.serializers import BaseModelSerializer, UserSerializer
from .models import Organisation


class OrganisationSerializer(BaseModelSerializer):
    users = UserSerializer(many=True, required=False)

    class Meta:
        model = Organisation
        fields = [
            'uuid',
            'name',
            'users',
            'default_billing'
        ]
        action_fields = {
            'list': [
                'uuid',
                'name'
            ]
        }
