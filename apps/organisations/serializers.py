from main.serializers import BaseModelSerializer
from .models import Organisation


class OrganisationSerializer(BaseModelSerializer):
    class Meta:
        model = Organisation
        fields = [
            'uuid',
            'name',
            'default_billing',
            'is_active'
        ]
        action_fields = {
            'list': [
                'uuid',
                'name'
            ]
        }
