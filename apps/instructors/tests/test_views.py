from rest_framework import status
from main.tests.utils.cases import ViewSetTestCase
from ..models import InstructorProfile


class InstructorViewSetTestCase(ViewSetTestCase):
    def setUp(self):
        super().setUp()
        self.superuser, _ = self.create_superuser()
        self.instructor = self.create_instructor()
        self.category = self.create_category()

    def test_create_instructor(self):
        employee = self.create_employee()
        resp, instructor = self.post_request_with_object_asserts(
            f'/api/v1/profiles/instructors/',
            InstructorProfile,
            data={
                'employee': employee.user.uuid,
                'irn': self.fake.irn(),
                'categories': [
                    self.category.uuid
                ]
            },
            skip_asserts=['categories'],
            auth_user=self.superuser
        )

        self.assertTrue(resp.data['categories'][0], self.category.uuid)
        self.assertEqual(self.instructor.uuid, self.instructor.employee.user.uuid)
        self.assertEqual(instructor.created_by, self.superuser)

    def test_update_instructor(self):
        resp, instructor = self.patch_request_with_object_asserts(
            f'/api/v1/profiles/instructors/{self.instructor.employee.user.uuid}/',
            InstructorProfile,
            data={
                'irn': self.fake.irn(),
                'categories': [
                    self.category.uuid
                ]
            },
            skip_asserts=['categories'],
            auth_user=self.superuser
        )
        self.assertTrue(resp.data['categories'][0], self.category.uuid)

    def test_retrieve_instructor(self):
        resp = self.get_request(f'/api/v1/profiles/instructors/{self.instructor.employee.user.uuid}/', auth_user=self.superuser)

        # TODO: Add more fields to this test
        self.assertStatusEqual(resp, status.HTTP_200_OK)
        self.assertEqual(resp.data['employee'], self.instructor.employee.user.uuid)

    def test_list_instructors(self):
        resp = self.get_request(f'/api/v1/profiles/instructors/', auth_user=self.superuser)

        # TODO: Add more fields to this test
        self.assertStatusEqual(resp, status.HTTP_200_OK)
        self.assertEqual(len(resp.data), 1)
        self.assertEqual(resp.data[0]['employee'], self.instructor.employee.user.uuid)

    def test_list_instructors_with_user_filter(self):
        instructor2 = self.create_instructor()
        resp = self.get_request(
            f'/api/v1/profiles/instructors/?user__in={self.instructor.employee.user.uuid},{instructor2.employee.user.uuid}',
            auth_user=self.superuser
        )

        self.assertStatusEqual(resp, status.HTTP_200_OK)
        self.assertEqual(len(resp.data), 2)
        self.assertNotEqual(resp.data[0]['employee'], resp.data[1]['employee'])

        for item in resp.data:
            assert item['employee'] == self.instructor.employee.user.uuid \
                or item['employee'] == instructor2.employee.user.uuid

    def test_list_instructor_with_organisation_filter(self):
        instructor = self.create_instructor()
        organisation = self.create_organisation()
        self.create_user_organisation(instructor.employee.user, organisation)

        resp = self.get_request(
            f'/api/v1/profiles/instructors/?organisation={organisation.uuid}',
            auth_user=self.superuser
        )

        self.assertStatusEqual(resp, status.HTTP_200_OK)
        self.assertEqual(len(resp.data), 1)
