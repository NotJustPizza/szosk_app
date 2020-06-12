from django.db.models import Q
from main.views import GuardedModelViewSet
from apps.permissions.utils import create_allowed_organisations_subquery, create_owned_organisations_subquery
from apps.employees.models import EmployeeProfile
from apps.students.models import StudentProfile
from .serializers import GroupSerializer
from .filters import GroupFilter
from .models import Group


class GroupViewSet(GuardedModelViewSet):
    queryset = Group.objects.none()
    serializer_class = GroupSerializer
    filter_class = GroupFilter

    def get_queryset(self):
        user = self.request.user

        if user.is_superuser:
            return Group.objects.all()
        else:
            student = None
            employee = None

            try:
                student = user.student
            except StudentProfile.DoesNotExist:
                pass

            try:
                employee = user.employee
            except EmployeeProfile.DoesNotExist:
                pass

            return Group.objects.filter(
                (Q(students__contains=student))
                | (Q(organisation__in=create_allowed_organisations_subquery(employee, 'view_group')))
                | (Q(organisation__in=create_owned_organisations_subquery(user)))
            )
