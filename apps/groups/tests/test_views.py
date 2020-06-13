from rest_framework import status
from main.tests.utils.cases import ViewSetTestCase
from ..models import LectureGroup, StudentLectureGroup


class LectureGroupViewSetTestCase(ViewSetTestCase):
    def setUp(self):
        super().setUp()
        self.superuser, _ = self.create_superuser()
        self.organisation = self.create_organisation()
        self.category = self.create_category()
        self.student = self.create_student()

    def test_create_group(self):
        self.post_request_with_object_asserts(
            f'/api/v1/lecture-groups/',
            LectureGroup,
            data={
                'name': self.fake.category(),
                'organisation': self.organisation.uuid,
                'category': self.category.uuid,
                #'students': [self.student.uuid],
                'is_active': True
            },
            auth_user=self.superuser
        )

    def test_list_groups(self, filters=None, auth_user=None):
        group = self.create_lecture_group(
            organisation=self.organisation,
            category=self.category
        )

        if auth_user is None:
            auth_user = self.superuser

        if filters is not None:
            # We add second group to check if filter works
            group = self.create_lecture_group(**filters)

            filters_query = '?'

            for key, value in filters.items():
                filters_query += f'{key}={value.uuid}&'
        else:
            filters_query = ''

        # Assign student to tested group
        self.create_student_lecture_group(self.student, group)

        response = self.get_request(f'/api/v1/lecture-groups/{filters_query}', auth_user=auth_user)
        self.assertStatusEqual(response, status.HTTP_200_OK)
        self.assertEqual(len(response.data), 1)
        # TODO: Make each test remove tested property and check if there is no left at the end of test
        self.assertEqual(response.data[0]['uuid'], group.uuid)
        self.assertEqual(response.data[0]['organisation'], group.organisation.uuid)
        self.assertEqual(response.data[0]['category'], group.category.uuid)
        self.assertEqual(len(response.data[0]['students']), 1)
        self.assertEqual(response.data[0]['students'][0], self.student.uuid)
        self.assertEqual(response.data[0]['is_active'], group.is_active)
        self.assertTrue(group.is_active)

        return group, response

    def test_list_organisation_groups(self):
        self.test_list_groups(filters={'organisation': self.create_organisation()})

    def test_list_groups_as_instructor(self):
        instructor = self.create_instructor()
        self.create_user_organisation(instructor.employee.user, self.organisation)
        self.create_employee_permission(instructor.employee, self.organisation, 'view_lecturegroup')

        self.test_list_groups(auth_user=instructor.employee.user)

    def test_list_groups_as_employee(self):
        employee = self.create_employee()
        self.create_user_organisation(employee.user, self.organisation)
        self.create_employee_permission(employee, self.organisation, 'view_lecturegroup')

        self.test_list_groups(auth_user=employee.user)

    def test_list_groups_as_student(self):
        self.test_list_groups(auth_user=self.student.user)
