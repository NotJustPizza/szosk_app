from rest_framework import status
from main.tests.utils.cases import ViewSetTestCase


class StudentViewSetTestCase(ViewSetTestCase):
    def setUp(self):
        super().setUp()
        self.superuser, _ = self.create_superuser()
        self.student = self.create_student()
        # TODO: Add billings to user in order to test hours_limit

    def test_retrieve_student(self):
        resp = self.get_request(f'/api/v1/profiles/students/{self.student.uuid}/', auth_user=self.superuser)

        # TODO: Add more fields to this test
        self.assertStatusEqual(resp, status.HTTP_200_OK)
        self.assertEqual(resp.data['uuid'], self.student.uuid)
        self.assertEqual(resp.data['pkk'], self.student.pkk)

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
