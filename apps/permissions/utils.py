from django.db.models import Subquery
from django.contrib.auth.models import Permission
from apps.organisations.models import UserOrganisation
from .models import EmployeePermission


def create_allowed_organisations_subquery(employee, perm_codename):
    # Get permission by codename
    permission = Permission.objects.get(codename=perm_codename)

    if hasattr(employee, 'user'):
        user_id = employee.user_id
    else:
        user_id = None

    # Get organisations that user is member of
    active_organisations_subquery = Subquery(
        UserOrganisation.objects.filter(user_id=user_id, is_active=True).values('organisation_id')
    )

    # Get organisations that user has access to
    return Subquery(
        EmployeePermission.objects.filter(
            employee=employee,
            permission=permission,
            organisation__in=active_organisations_subquery
        ).values('organisation_id')
    )


def create_owned_organisations_subquery(user):
    return Subquery(
        UserOrganisation.objects.filter(user=user, is_owner=True, is_active=True).values('organisation_id')
    )
