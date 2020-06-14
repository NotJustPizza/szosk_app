from main.utils import swagger_fake_view_queryset_guard
from main.views import GuardedModelViewSet
from .serializers import InstructorProfileSerializer
from .models import InstructorProfile


class InstructorProfileViewSet(GuardedModelViewSet):
    model = InstructorProfile
    queryset = InstructorProfile.objects.none()
    serializer_class = InstructorProfileSerializer

    @swagger_fake_view_queryset_guard
    def get_queryset(self):
        self.model.objects.get(employee__user=self.kwargs['user_pk'])
