from rest_framework import serializers
from main.serializers import BaseModelSerializer
from .models import StudentProfile


class StudentProfileSerializer(BaseModelSerializer):
    user = serializers.PrimaryKeyRelatedField(read_only=True)

    class Meta:
        model = StudentProfile
        fields = [
            'uuid',
            'pkk',
            'user'
        ]
