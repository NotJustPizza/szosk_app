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

    def _test_create_drive(self):
        return self.post_request_with_object_asserts(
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

    def test_list_drives(self):
        # We need to create some drive first
        # so we end-up with chained test
        _, drive = self._test_create_drive()

        response = self.get_request(f'/api/v1/organisations/{self.organisation.uuid}/drives/', auth_user=self.superuser)

        self.assertStatusEqual(response, status.HTTP_200_OK)
        self.assertEqual(len(response.data), 1)

        # TODO: Add more fields to this test
        # TODO: Make each test remove tested property and check if there is no left at the end of test
        self.assertEqual(response.data[0]['uuid'], drive.uuid)
        self.assertEqual(response.data[0]['instructor'], drive.instructor.uuid)
        self.assertEqual(response.data[0]['organisation'], drive.organisation.uuid)
        self.assertEqual(response.data[0]['student'], drive.student.uuid)
        self.assertEqual(response.data[0]['vehicle'], drive.vehicle.uuid)
        self.assertEqual(response.data[0]['category'], drive.category.uuid)
        self.assertEqual(response.data[0]['start_date'], drive.start_date.isoformat()[:-6] + 'Z')
        self.assertEqual(response.data[0]['end_date'], drive.end_date.isoformat()[:-6] + 'Z')
        self.assertEqual(response.data[0]['is_finalized'], drive.is_finalized)
        self.assertFalse(drive.is_finalized)
