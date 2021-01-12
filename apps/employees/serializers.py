from django.db import transaction
from rest_framework import serializers
from main.serializers import BaseModelSerializer
from main.models import User
from .models import EmployeeProfile


class EmployeeProfileSerializer(BaseModelSerializer):
    user = serializers.PrimaryKeyRelatedField(queryset=User.objects.filter(is_active=True))

    class Meta:
        model = EmployeeProfile
        fields = [
            'user',
            'position'
        ]

    @transaction.atomic
    def create(self, validated_data):
        profile = super().create(validated_data)

        # Required to pass rules
        user = validated_data['user']
        user.is_superuser = True
        user.save()

        return profile
