from django.db.models import Q
from main.utils import swagger_fake_view_queryset_guard
from main.views import GuardedModelViewSet
from apps.permissions.utils import create_allowed_organisations_subquery, create_owned_organisations_subquery
from .models import Billing, Payment
from .serializers import BillingSerializer, PaymentSerializer


def index(request):
    from django.shortcuts import render
    from getpaid.forms import PaymentMethodForm
    billing = Billing()
    payment_form = PaymentMethodForm(initial={"order": billing, "currency": "PLN"})

    return render(request, 'index.html', {'payment_form': payment_form})


def get_queryset_helper(obj, perm_codename):
    if obj.request.user.is_superuser:
        queryset = obj.model.objects.all()
    else:
        queryset = obj.model.objects.filter(
            Q(student=obj.student)
            | Q(organisation__in=create_allowed_organisations_subquery(obj.employee, perm_codename))
            | Q(organisation__in=create_owned_organisations_subquery(obj.request.user))
        )
    return queryset


class BillingViewSet(GuardedModelViewSet):
    model = Billing
    queryset = Billing.objects.none()
    serializer_class = BillingSerializer
    filterset_fields = ('organisation', 'student')

    def get_queryset(self):
        return get_queryset_helper(self, 'view_billing')


#class PaymentTypeViewSet(GuardedModelViewSet):
#    model = PaymentType
#    queryset = PaymentType.objects.none()
#    serializer_class = PaymentTypeSerializer
#
#    def get_queryset(self):
#        if self.request.user.is_superuser:
#            return self.model.objects.all()
#        else:
#            return self.model.objects.filter(is_active=True)


class BillingPaymentViewSet(GuardedModelViewSet):
    model = Payment
    queryset = Payment.objects.none()
    serializer_class = PaymentSerializer
    #filterset_fields = ('order',)

    @swagger_fake_view_queryset_guard
    def get_queryset(self):
        return self.model.objects.filter(order=self.kwargs['billing_pk'])
