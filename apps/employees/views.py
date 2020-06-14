from main.utils import swagger_fake_view_queryset_guard
from main.views import GuardedModelViewSet
from .serializers import EmployeeProfileSerializer
from .models import EmployeeProfile


class EmployeeProfileViewSet(GuardedModelViewSet):
    model = EmployeeProfile
    queryset = EmployeeProfile.objects.none()
    serializer_class = EmployeeProfileSerializer

    @swagger_fake_view_queryset_guard
    def get_queryset(self):
        return self.model.objects.get(employee__user=self.kwargs['user_pk'])
