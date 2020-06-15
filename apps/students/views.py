from main.views import GuardedModelViewSet
from .serializers import StudentProfileSerializer
from .models import StudentProfile


class StudentProfileViewSet(GuardedModelViewSet):
    model = StudentProfile
    queryset = StudentProfile.objects.none()
    serializer_class = StudentProfileSerializer
    filterset_fields = ('user',)

    def get_queryset(self):
        # TODO: Extend it to allow instructors and owners to see their students
        user = self.request.user

        if user.is_superuser:
            return self.model.objects.all()
        else:
            return self.model.objects.filter(user=user)
