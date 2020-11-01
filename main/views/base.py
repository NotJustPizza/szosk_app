from abc import ABCMeta
from rest_framework.viewsets import ModelViewSet
from apps.permissions.mixins import PermissionViewSetMixin
from apps.students.models import StudentProfile
from apps.employees.models import EmployeeProfile
from apps.instructors.models import InstructorProfile
from .mixins import KwargsToContextViewSetMixin


class GuardedModelViewSet(PermissionViewSetMixin, KwargsToContextViewSetMixin, ModelViewSet, metaclass=ABCMeta):
    # Disabled trace and options
    http_method_names = ['get', 'head', 'post', 'put', 'patch', 'delete']
    # Initial values for profiles
    student = None
    employee = None
    instructor = None

    def initial(self, *args, **kwargs):
        super().initial(*args, **kwargs)

        # Skip if user is anonymous as he will not have any profiles
        if self.request.user.is_anonymous:
            return

        try:
            self.student = self.request.user.student
        except StudentProfile.DoesNotExist:
            pass

        try:
            self.employee = self.request.user.employee
            try:
                self.instructor = self.request.user.employee.instructor
            except InstructorProfile.DoesNotExist:
                pass
        except EmployeeProfile.DoesNotExist:
            pass
