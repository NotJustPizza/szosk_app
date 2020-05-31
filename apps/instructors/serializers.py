from rest_framework import serializers
from main.serializers import BaseModelSerializer
from .models import InstructorProfile


class InstructorProfileSerializer(BaseModelSerializer):
    class Meta:
        model = InstructorProfile
        fields = [
            'uuid',
            'irn'
        ]
