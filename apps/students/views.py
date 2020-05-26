from main.utils import swagger_fake_view_queryset_guard
from main.views import GuardedModelViewSet
from .serializers import StudentProfileSerializer
from .models import StudentProfile


class StudentProfileViewSet(GuardedModelViewSet):
    queryset = StudentProfile.objects.none()
    serializer_class = StudentProfileSerializer

    @swagger_fake_view_queryset_guard
    def get_queryset(self):
        StudentProfile.objects.get(user=self.kwargs['user_pk'])
