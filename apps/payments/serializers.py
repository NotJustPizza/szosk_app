from rest_framework import serializers
from main.serializers import BaseModelSerializer
from apps.organisations.models import Organisation
from apps.students.models import StudentProfile
from .models import Billing


class BillingSerializer(BaseModelSerializer):
    organisation = serializers.PrimaryKeyRelatedField(queryset=Organisation.objects.filter(is_active=True))
    student = serializers.PrimaryKeyRelatedField(queryset=StudentProfile.objects.all())

    class Meta:
        model = Billing
        fields = [
            'uuid',
            'comment',
            'organisation',
            'student',
            'amount',
            'drive_hours',
            'due_date'
        ]
