from main.serializers import BaseModelSerializer
from .models import Organisation


class OrganisationSerializer(BaseModelSerializer):
    class Meta:
        model = Organisation
        fields = [
            'uuid',
            'name',
            'default_billing'
        ]
        action_fields = {
            'list': [
                'uuid',
                'name'
            ]
        }
