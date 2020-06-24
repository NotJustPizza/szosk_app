from rest_framework import status
from main.tests.utils.cases import ViewSetTestCase
from ..models import StudentProfile


class StudentViewSetTestCase(ViewSetTestCase):
    def setUp(self):
        super().setUp()
        self.superuser, _ = self.create_superuser()
        self.student = self.create_student()
        # TODO: Add billings to user in order to test hours_limit

    def test_create_student(self):
        user, _ = self.create_user()
        resp, student = self.post_request_with_object_asserts(f'/api/v1/profiles/students/', StudentProfile, data={
            'user': user.uuid,
            'pkk': self.fake.pkk()
        }, auth_user=self.superuser)

        self.assertEqual(self.student.uuid, self.student.user.uuid)
        self.assertEqual(student.created_by, self.superuser)

    def test_retrieve_student(self):
        resp = self.get_request(f'/api/v1/profiles/students/{self.student.user.uuid}/', auth_user=self.superuser)

        # TODO: Add more fields to this test
        self.assertStatusEqual(resp, status.HTTP_200_OK)
        self.assertEqual(resp.data['user'], self.student.user.uuid)

    def test_list_students(self):
        resp = self.get_request(f'/api/v1/profiles/students/', auth_user=self.superuser)

        # TODO: Add more fields to this test
        self.assertStatusEqual(resp, status.HTTP_200_OK)
        self.assertEqual(len(resp.data), 1)
        self.assertEqual(resp.data[0]['user'], self.student.user.uuid)

    def test_list_students_with_user_filter(self):
        student2 = self.create_student()
        resp = self.get_request(
            f'/api/v1/profiles/students/?user__in={self.student.user.uuid},{student2.user.uuid}',
            auth_user=self.superuser
        )

        self.assertStatusEqual(resp, status.HTTP_200_OK)
        self.assertEqual(len(resp.data), 2)
        self.assertNotEqual(resp.data[0]['user'], resp.data[1]['user'])

        for item in resp.data:
            assert item['user'] == self.student.user.uuid \
                or item['user'] == student2.user.uuid

    def test_list_student_with_organisation_filter(self):
        student = self.create_student()
        organisation = self.create_organisation()
        self.create_user_organisation(student.user, organisation)

        resp = self.get_request(
            f'/api/v1/profiles/students/?organisation={organisation.uuid}',
            auth_user=self.superuser
        )

        self.assertStatusEqual(resp, status.HTTP_200_OK)
        self.assertEqual(len(resp.data), 1)
