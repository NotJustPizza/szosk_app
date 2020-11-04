from django.db.models import Q
from main.views import GuardedModelViewSet
from apps.permissions.utils import create_allowed_organisations_subquery, create_owned_organisations_subquery
from .models import Billing
from .serializers import BillingSerializer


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

