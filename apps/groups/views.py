from django.db.models import Q
from main.views import GuardedModelViewSet
from apps.permissions.utils import create_allowed_organisations_subquery, create_owned_organisations_subquery
from apps.employees.models import EmployeeProfile
from apps.students.models import StudentProfile
from .serializers import LectureGroupSerializer
from .filters import LectureGroupFilter
from .models import LectureGroup


class LectureGroupViewSet(GuardedModelViewSet):
    queryset = LectureGroup.objects.none()
    serializer_class = LectureGroupSerializer
    filter_class = LectureGroupFilter

    def get_queryset(self):
        user = self.request.user

        if user.is_superuser:
            return LectureGroup.objects.all()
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

            return LectureGroup.objects.filter(
                (Q(students=student))
                | (Q(organisation__in=create_allowed_organisations_subquery(employee, 'view_lecturegroup')))
                | (Q(organisation__in=create_owned_organisations_subquery(user)))
            )
