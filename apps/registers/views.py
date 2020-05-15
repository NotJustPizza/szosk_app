from rest_framework import mixins
from rest_framework import generics
from rest_framework.decorators import authentication_classes, permission_classes
from main.models import User
from apps.students.models import StudentProfile
from .serializers import RegisterStudentSerializer, RegisterOwnerSerializer


@authentication_classes([])
@permission_classes([])
class RegisterStudentView(mixins.CreateModelMixin, generics.GenericAPIView):
    queryset = StudentProfile.objects.none()
    serializer_class = RegisterStudentSerializer

    def post(self, request, *args, **kwargs):
        return self.create(request, *args, **kwargs)


@authentication_classes([])
@permission_classes([])
class RegisterOwnerView(mixins.CreateModelMixin, generics.GenericAPIView):
    queryset = User.objects.none()
    serializer_class = RegisterOwnerSerializer

    def post(self, request, *args, **kwargs):
        return self.create(request, *args, **kwargs)
