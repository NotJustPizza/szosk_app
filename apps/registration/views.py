from rest_framework import mixins
from rest_framework import generics
from rest_framework.decorators import authentication_classes, permission_classes
from main.models import User
from apps.students.models import StudentProfile
from apps.employees.models import EmployeeProfile
from apps.instructors.models import InstructorProfile
from .serializers import (
    RegisterStudentSerializer,
    RegisterEmployeeSerializer,
    RegisterInstructorSerializer,
    RegisterOwnerSerializer
)


@authentication_classes([])
@permission_classes([])
class BaseRegisterView(mixins.CreateModelMixin, generics.GenericAPIView):
    queryset = None
    serializer_class = None
    http_method_names = ['post']

    def post(self, request, *args, **kwargs):
        return self.create(request, *args, **kwargs)


class RegisterStudentView(BaseRegisterView):
    model = StudentProfile
    queryset = StudentProfile.objects.none()
    serializer_class = RegisterStudentSerializer


class RegisterEmployeeView(BaseRegisterView):
    model = EmployeeProfile
    queryset = EmployeeProfile.objects.none()
    serializer_class = RegisterEmployeeSerializer


class RegisterInstructorView(BaseRegisterView):
    model = InstructorProfile
    queryset = InstructorProfile.objects.none()
    serializer_class = RegisterInstructorSerializer


class RegisterOwnerView(BaseRegisterView):
    model = User
    queryset = User.objects.none()
    serializer_class = RegisterOwnerSerializer
