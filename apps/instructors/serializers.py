from rest_framework import serializers
from main.serializers import BaseModelSerializer
from apps.employees.models import EmployeeProfile
from .models import InstructorProfile


class InstructorProfileSerializer(BaseModelSerializer):
    employee = serializers.PrimaryKeyRelatedField(queryset=EmployeeProfile.objects.filter(user__is_active=True))

    class Meta:
        model = InstructorProfile
        fields = [
            'employee',
            'irn'
        ]
