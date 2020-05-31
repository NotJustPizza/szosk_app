from rest_framework.response import Response
from main.utils import swagger_fake_view_queryset_guard
from main.views import GuardedModelViewSet
from .serializers import StudentProfileSerializer
from .models import StudentProfile


class StudentProfileViewSet(GuardedModelViewSet):
    queryset = StudentProfile.objects.none()
    serializer_class = StudentProfileSerializer

    @swagger_fake_view_queryset_guard
    def get_queryset(self):
        return StudentProfile.objects.filter(user=self.kwargs['user_pk'])

    # Return first record only assuming that we will have one profile per user
    def list(self, request, *args, **kwargs):
        instance = self.get_queryset().first()
        serializer = self.get_serializer(instance)
        return Response(serializer.data)
