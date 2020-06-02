from main.serializers import BaseModelSerializer
from .models import EmployeeProfile


class EmployeeProfileSerializer(BaseModelSerializer):
    class Meta:
        model = EmployeeProfile
        fields = [
            'uuid',
            'position'
        ]
