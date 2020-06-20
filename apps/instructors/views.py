from main.views import GuardedModelViewSet
from .serializers import InstructorProfileSerializer
from .models import InstructorProfile
from .filters import InstructorProfileFilter


class InstructorProfileViewSet(GuardedModelViewSet):
    model = InstructorProfile
    queryset = InstructorProfile.objects.none()
    serializer_class = InstructorProfileSerializer
    filter_class = InstructorProfileFilter

    def get_queryset(self):
        # TODO: Extend it with permissions
        user = self.request.user

        if user.is_superuser:
            return self.model.objects.all()
        else:
            return self.model.objects.filter(user=user)
