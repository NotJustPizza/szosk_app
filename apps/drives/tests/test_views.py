from dateutil import tz
from rest_framework import status
from main.settings import TIME_ZONE
from main.tests.utils.cases import ViewSetTestCase
from apps.permissions.models import EmployeePermission
from apps.drives.models import Drive


class DriveViewSetTestCase(ViewSetTestCase):
    def setUp(self):
        super().setUp()
        self.superuser, _ = self.create_superuser()
        self.organisation = self.create_organisation()
        self.category = self.create_category()
        self.student = self.create_student()
        self.instructor = self.create_instructor()
        self.vehicle = self.create_vehicle(self.organisation)

    def test_create_drive(self):
        self.post_request_with_object_asserts(
            f'/api/v1/drives/',
            Drive,
            data={
                'organisation': self.organisation.uuid,
                'instructor': self.instructor.uuid,
                'student': self.student.uuid,
                'vehicle': self.vehicle.uuid,
                'category': self.category.uuid,
                # Output value is returned with timezone, so we need to set it here as well
                'start_date': self.fake.date_time(tzinfo=tz.gettz(TIME_ZONE)),
                'end_date': self.fake.date_time(tzinfo=tz.gettz(TIME_ZONE)),
                'is_finalized': False
            },
            auth_user=self.superuser
        )

    def test_list_drives(self, filters=None, auth_user=None):
        # We always need at least on drive
        drive = self.create_drive(
            organisation=self.organisation,
            instructor=self.instructor,
        )

        if auth_user is None:
            auth_user = self.superuser

        if filters is not None:
            # We add second drive to check if filter works
            drive = self.create_drive(**filters)
            filters_query = '?'

            for key, value in filters.items():
                filters_query += f'{key}={value.uuid}&'
        else:
            filters_query = ''

        response = self.get_request(f'/api/v1/drives/{filters_query}', auth_user=auth_user)
        self.assertStatusEqual(response, status.HTTP_200_OK)
        self.assertEqual(len(response.data), 1)
        self.assertEqual(response.data[0]['uuid'], drive.uuid)
        self.assertEqual(response.data[0]['instructor'], drive.instructor.uuid)
        self.assertEqual(response.data[0]['organisation'], drive.organisation.uuid)

        return drive, response

    def test_list_organisation_drives(self):
        self.test_list_drives(filters={'organisation': self.create_organisation()})

    def test_list_instructor_drives(self):
        self.test_list_drives(filters={'instructor': self.create_instructor()})

    def test_list_drives_as_instructor(self):
        self.test_list_drives(auth_user=self.instructor.employee.user)

    def test_list_drives_as_employee(self):
        employee = self.create_employee()
        self.create_employee_permission(employee, self.organisation, 'view_drive')

        self.test_list_drives(auth_user=employee.user)
