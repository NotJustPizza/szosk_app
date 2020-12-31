from django.db.models import Q
from rest_framework import status
from rest_framework.permissions import IsAuthenticated
from rest_framework.response import Response
from rest_framework.views import APIView

from main.utils import datetime_next_year
from main.views import GuardedModelViewSet
from apps.permissions.utils import create_allowed_organisations_subquery, create_owned_organisations_subquery
from .serializers import LectureGroupSerializer
from .filters import LectureGroupFilter
from .models import LectureGroup
from ..organisations.models import Organisation
from ..payments.models import Billing
from ..students.models import StudentProfile


class LectureGroupViewSet(GuardedModelViewSet):
    model = LectureGroup
    queryset = LectureGroup.objects.none()
    serializer_class = LectureGroupSerializer
    filter_class = LectureGroupFilter

    def get_queryset(self):
        if self.request.user.is_superuser:
            return self.model.objects.all()
        else:
            return self.model.objects.filter(
                Q(students=self.student)
                | Q(organisation__in=create_allowed_organisations_subquery(self.employee, 'view_lecturegroup'))
                | Q(organisation__in=create_owned_organisations_subquery(self.request.user))
            )


class JoinLectureGroupView(APIView):
    http_method_names = ['post']
    permission_classes = [IsAuthenticated]

    def post(self, request):
        lecture_group_id = request.data.get('lecture_group_id')
        organisation_id = request.data.get('organisation_id')

        try:
            lecture_group = LectureGroup.objects.get(id=lecture_group_id)
            organisation = Organisation.objects.get(id=organisation_id)
            student_profile = StudentProfile.objects.get(user_id=self.request.user.id)

            billing = Billing(comment=f'Kurs - {lecture_group.name} (id: {lecture_group_id})',
                              organisation=organisation,
                              student=student_profile,
                              amount=organisation.default_billing * 100,
                              drive_hours=0,
                              due_date=datetime_next_year())

            billing.save(lecture_group_id=lecture_group_id)

            return Response(billing.payment_intent_id, status=status.HTTP_201_CREATED)

        except:
            return Response(status=status.HTTP_500_INTERNAL_SERVER_ERROR)
