from rest_framework.response import Response
from main.utils import swagger_fake_view_queryset_guard
from main.views import GuardedModelViewSet
from .serializers import InstructorProfileSerializer
from .models import InstructorProfile


class InstructorProfileViewSet(GuardedModelViewSet):
    queryset = InstructorProfile.objects.none()
    serializer_class = InstructorProfileSerializer

    @swagger_fake_view_queryset_guard
    def get_queryset(self):
        InstructorProfile.objects.get(user=self.kwargs['user_pk'])

    # Return first record only assuming that we will have one profile per user
    def list(self, request, *args, **kwargs):
        instance = self.get_queryset().first()
        serializer = self.get_serializer(instance)
        return Response(serializer.data)
