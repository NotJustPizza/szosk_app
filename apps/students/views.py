from rest_framework.response import Response
from main.views import GuardedModelViewSet
from .serializers import StudentProfileSerializer
from .models import StudentProfile


class StudentProfileViewSet(GuardedModelViewSet):
    model = StudentProfile
    queryset = StudentProfile.objects.none()
    serializer_class = StudentProfileSerializer

    def get_queryset(self):
        # TODO: Extend it to allow instructors and owners to see their students
        user = self.request.user

        if user.is_superuser:
            return self.model.objects.all()
        else:
            return self.model.objects.filter(user=user)

    # Return first record only assuming that we will have one profile per user
    def list(self, request, *args, **kwargs):
        instance = self.get_queryset().first()
        serializer = self.get_serializer(instance)
        return Response(serializer.data)
