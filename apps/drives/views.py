from django.db.models import Q
from main.views import GuardedModelViewSet
from apps.permissions.utils import create_allowed_organisations_subquery
from apps.employees.models import EmployeeProfile
from apps.instructors.models import InstructorProfile
from apps.students.models import StudentProfile
from .serializers import DriveSerializer
from .models import Drive


class DriveViewSet(GuardedModelViewSet):
    queryset = Drive.objects.none()
    serializer_class = DriveSerializer
    filterset_fields = ('organisation', 'instructor', 'student')

    def get_queryset(self):
        user = self.request.user

        if user.is_superuser:
            return Drive.objects.all()
        else:
            student = None
            instructor = None

            try:
                student = user.student
            except StudentProfile.DoesNotExist:
                pass

            try:
                instructor = user.employee.instructor
            except (InstructorProfile.DoesNotExist, EmployeeProfile.DoesNotExist):
                pass

            return Drive.objects.filter(
                (Q(student__isnull=False) & Q(student=student))
                | (Q(organisation__in=create_allowed_organisations_subquery(user.employee, 'view_drive')))
                | (Q(instructor__isnull=False) & Q(instructor=instructor)))
