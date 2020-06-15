from main.views import GuardedModelViewSet
from .serializers import EmployeeProfileSerializer
from .models import EmployeeProfile


class EmployeeProfileViewSet(GuardedModelViewSet):
    model = EmployeeProfile
    queryset = EmployeeProfile.objects.none()
    serializer_class = EmployeeProfileSerializer
    filterset_fields = ('user',)

    def get_queryset(self):
        # TODO: Extend it with permissions
        user = self.request.user

        if user.is_superuser:
            return self.model.objects.all()
        else:
            return self.model.objects.filter(user=user)
