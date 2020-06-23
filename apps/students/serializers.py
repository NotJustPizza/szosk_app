from rest_framework import serializers
from main.serializers import BaseModelSerializer
from main.models import User
from .models import StudentProfile


class StudentProfileSerializer(BaseModelSerializer):
    user = serializers.PrimaryKeyRelatedField(queryset=User.objects.filter(is_active=True))

    class Meta:
        model = StudentProfile
        fields = [
            'user',
            'pkk'
        ]
