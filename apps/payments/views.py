import requests
import stripe
from django.db.models import Q
from rest_framework.response import Response
from rest_framework import status
from rest_framework.permissions import IsAuthenticated
from rest_framework.views import APIView
from stripe.error import CardError

from main.settings import STRIPE_API_KEY
from main.views import GuardedModelViewSet
from apps.permissions.utils import create_allowed_organisations_subquery, create_owned_organisations_subquery
from .models import Billing
from .serializers import BillingSerializer
from ..groups.models import StudentLectureGroup, LectureGroup
from ..students.models import StudentProfile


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


class StripePayView(APIView):
    http_method_names = ['post']
    permission_classes = [IsAuthenticated]

    def post(self, request):
        payment_intent_id = request.data.get('payment_intent_id')
        payment_method_id = request.data.get('payment_method_id')
        payment_method_data = {'type': 'card', 'card': {'token': payment_method_id}}
        stripe.api_key = STRIPE_API_KEY

        try:
            response = stripe.PaymentIntent.confirm(
                payment_intent_id,
                payment_method_data=payment_method_data
            )

            if response.status == 'succeeded':
                billing = Billing.objects.get(payment_intent_id=payment_intent_id)
                billing.paid = True
                billing.save()

                # If billing is related to lecture group then add student to group
                if 'lecture_group_id' in response.metadata:
                    student_profile = StudentProfile.objects.get(user_id=self.request.user.id)
                    lecture_group = LectureGroup.objects.get(id=response.metadata['lecture_group_id'])

                    StudentLectureGroup.objects.create(student=student_profile,
                                                       group=lecture_group)

            return Response(response)

        except CardError as error:
            return Response(error.user_message, status=status.HTTP_500_INTERNAL_SERVER_ERROR)


class StripePaymentsListView(APIView):
    http_method_names = ['get']
    permission_classes = [IsAuthenticated]

    def get(self, request):
        stripe.api_key = STRIPE_API_KEY
        charges = []
        params = self.request.query_params

        for charge in stripe.Charge.list(limit=100).auto_paging_iter():
            if params is None:
                charges.append(charge)
            else:
                metadata = charge.metadata
                if metadata:
                    matches = True
                    for param in params:
                        if getattr(metadata, param) != params[param]:
                            matches = False
                            break
                    if matches:
                        charges.append(charge)

        return Response(charges)
