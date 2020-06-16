from rest_framework import status
from main.tests.utils.cases import ViewSetTestCase


class StudentViewSetTestCase(ViewSetTestCase):
    def setUp(self):
        super().setUp()
        self.superuser, _ = self.create_superuser()
        self.student = self.create_student()
        # TODO: Add billings to user in order to test hours_limit

    def test_retrieve_student(self):
        response = self.get_request(f'/api/v1/profiles/students/{self.student.uuid}/', auth_user=self.superuser)

        # TODO: Add more fields to this test
        self.assertStatusEqual(response, status.HTTP_200_OK)
        self.assertEqual(response.data['uuid'], self.student.uuid)
        self.assertEqual(response.data['pkk'], self.student.pkk)

    def test_list_students(self):
        response = self.get_request(f'/api/v1/profiles/students/', auth_user=self.superuser)

        # TODO: Add more fields to this test
        self.assertStatusEqual(response, status.HTTP_200_OK)
        self.assertEqual(len(response.data), 1)
        self.assertEqual(response.data[0]['user'], self.student.user.uuid)

    def test_list_students_with_user_filter(self):
        student2 = self.create_student()
        response = self.get_request(
            f'/api/v1/profiles/students/?user__in={self.student.user.uuid},{student2.user.uuid}',
            auth_user=self.superuser
        )

        self.assertStatusEqual(response, status.HTTP_200_OK)
        self.assertEqual(len(response.data), 2)
        self.assertEqual(response.data[0]['user'], self.student.user.uuid)
        self.assertEqual(response.data[1]['user'], student2.user.uuid)
