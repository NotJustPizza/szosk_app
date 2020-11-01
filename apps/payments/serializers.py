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


#class PaymentTypeSerializer(BaseModelSerializer):
#    class Meta:
#        model = PaymentType
#        fields = [
#            'uuid',
#            'name'
#        ]

#class PaymentSerializer(BaseNestedModelSerializer):
#    #type = serializers.PrimaryKeyRelatedField(queryset=PaymentType.objects.filter(is_active=True))
#    #organisation = serializers.PrimaryKeyRelatedField(queryset=Organisation.objects.filter(is_active=True))
#    #student = serializers.PrimaryKeyRelatedField(queryset=StudentProfile.objects.all())
#    amount_required = serializers.DecimalField(decimal_places=2, max_digits=20)
#    backend = serializers.ChoiceField(choices=registry.get_choices(GETPAID_CURRENCY))
#
#    parent_lookup_kwargs = {
#        'billing_pk': 'billing__id'
#    }
#
#    from getpaid.models import AbstractPayment
#    from getpaid.forms import PaymentMethodForm
#
#    def create(self, validated_data):
#        # Get billing from URL and pass as order to payment
#        billing = Billing.objects.get(pk=self.context['kwargs']['billing_pk'])
#        validated_data['order'] = billing#
#
#        payment = super().create(validated_data)
#
#        return payment
#
#    class Meta:
#        model = Payment
#        fields = [
#            'uuid',
#            'amount_required',
#            'backend'
#        ]
