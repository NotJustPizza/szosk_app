from main.serializers import BaseModelSerializer
from apps.locations.serializers import LocationSerializer
from .models import Organisation


class OrganisationSerializer(BaseModelSerializer):
    primary_location = LocationSerializer()

    class Meta:
        model = Organisation
        fields = [
            'uuid',
            'name',
            'default_billing',
            'primary_location',
            'is_active'
        ]
        action_fields = {
            'list': [
                'uuid',
                'name'
            ]
        }
