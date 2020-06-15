from main.views import GuardedModelViewSet
from .serializers import InstructorProfileSerializer
from .models import InstructorProfile


class InstructorProfileViewSet(GuardedModelViewSet):
    model = InstructorProfile
    queryset = InstructorProfile.objects.none()
    serializer_class = InstructorProfileSerializer
    filterset_fields = ('user',)

    def get_queryset(self):
        # TODO: Extend it with permissions
        user = self.request.user

        if user.is_superuser:
            return self.model.objects.all()
        else:
            return self.model.objects.filter(user=user)
