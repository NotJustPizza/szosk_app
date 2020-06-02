from dateutil import tz
from rest_framework import status
from main.settings import TIME_ZONE
from main.tests.utils.cases import ViewSetTestCase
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
            f'/api/v1/organisations/{self.organisation.uuid}/drives/',
            Drive,
            data={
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

    def test_list_organisation_drives(self):
        drive = self.create_drive(organisation=self.organisation)

        response = self.get_request(f'/api/v1/organisations/{self.organisation.uuid}/drives/', auth_user=self.superuser)

        self.assertStatusEqual(response, status.HTTP_200_OK)
        self.assertEqual(len(response.data), 1)

        # TODO: Add more fields to this test
        # TODO: Make each test remove tested property and check if there is no left at the end of test
        self.assertEqual(response.data[0]['uuid'], drive.uuid)
        self.assertEqual(response.data[0]['instructor'], drive.instructor.uuid)
        self.assertEqual(response.data[0]['organisation'], drive.organisation.uuid)

    def test_list_instructor_drives(self):
        drive = self.create_drive(instructor=self.instructor)

        response = self.get_request(
            f'/api/v1/instructor_profiles/{self.instructor.uuid}/drives/',
            auth_user=self.superuser
        )

        # TODO: Add more fields to this test
        # TODO: Make each test remove tested property and check if there is no left at the end of test
        self.assertEqual(response.data[0]['uuid'], drive.uuid)
        self.assertEqual(response.data[0]['instructor'], self.instructor.uuid)
        self.assertEqual(response.data[0]['organisation'], drive.organisation.uuid)
