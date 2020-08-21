from rest_framework import serializers
from main.serializers import BaseModelSerializer
from apps.organisations.models import Organisation
from apps.students.models import StudentProfile
from .models import Billing, Payment, PaymentType


class BillingSerializer(BaseModelSerializer):
    organisation = serializers.PrimaryKeyRelatedField(queryset=Organisation.objects.filter(is_active=True))
    student = serializers.PrimaryKeyRelatedField(queryset=StudentProfile.objects.all())

    class Meta:
        model = Billing
        fields = [
            'uuid',
            'name',
            'organisation',
            'student',
            'billing',
            'drive_hours',
            'due_date'
        ]


class PaymentTypeSerializer(BaseModelSerializer):
    class Meta:
        model = PaymentType
        fields = [
            'uuid',
            'name'
        ]


class PaymentSerializer(BaseModelSerializer):
    type = serializers.PrimaryKeyRelatedField(queryset=PaymentType.objects.filter(is_active=True))
    organisation = serializers.PrimaryKeyRelatedField(queryset=Organisation.objects.filter(is_active=True))
    student = serializers.PrimaryKeyRelatedField(queryset=StudentProfile.objects.all())

    class Meta:
        model = Payment
        fields = [
            'uuid',
            'type',
            'organisation',
            'student',
            'date',
            'value'
        ]
