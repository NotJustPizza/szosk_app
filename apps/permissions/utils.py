from django.db.models import Subquery
from django.contrib.auth.models import Permission
from .models import EmployeePermission


def create_allowed_organisations_subquery(employee, perm_codename):
    # Get permission by codename
    permission = Permission.objects.get(codename=perm_codename)

    # Get organisations that user has access to
    return Subquery(
        EmployeePermission.objects.filter(employee=employee, permission=permission).values('organisation_id')
    )
