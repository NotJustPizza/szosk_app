from main.views import GuardedModelViewSet
from .serializers import StudentProfileSerializer
from .models import StudentProfile
from .filters import StudentProfileFilter


class StudentProfileViewSet(GuardedModelViewSet):
    model = StudentProfile
    queryset = StudentProfile.objects.none()
    serializer_class = StudentProfileSerializer
    filter_class = StudentProfileFilter

    def get_queryset(self):
        # TODO: Extend it to allow instructors and owners to see their students
        user = self.request.user

        if user.is_superuser:
            queryset = self.model.objects.all()
        else:
            queryset = self.model.objects.filter(user=user)

        return queryset.prefetch_related('drive_set')
