from localflavor.pl.pl_voivodeships import VOIVODESHIP_CHOICES
from rest_framework import status
from main.tests.utils.cases import ViewSetTestCase
from ..models import Location


# TODO: Test corner cases
class LocationViewSetsTestCase(ViewSetTestCase):
    def setUp(self):
        super().setUp()
        self.superuser, _ = self.create_superuser()
        self.user, _ = self.create_user()
        self.organisation = self.create_organisation()

    def _test_create_location(self, endpoint, additional_data):
        address = self.fake.address().split('\n')

        return self.post_request_with_object_asserts(
            endpoint,
            Location,
            data={
                'address1': address[0],
                'address2': address[1],
                'zip_code': self.fake.postcode(),
                'voivodeship': self.fake.random_element(VOIVODESHIP_CHOICES)[0],
                'city': self.fake.city(),
                **additional_data
            },
            auth_user=self.superuser
        )

    def test_create_organisation_location(self):
        resp, location = self._test_create_location(
            f'/api/v1/organisations/{self.organisation.uuid}/locations/',
            {'organisation': self.organisation.uuid}
        )
        self.assertIsNone(resp.data['user'])
        self.assertIsNone(location.user)

    def test_create_user_location(self):
        resp, location = self._test_create_location(
            f'/api/v1/users/{self.user.uuid}/locations/',
            {'user': self.user.uuid}
        )
        self.assertIsNone(resp.data['organisation'])
        self.assertIsNone(location.organisation)

    def _test_list_locations(self, endpoint, location, auth_user=None):
        if auth_user is None:
            auth_user = self.superuser

        resp = self.get_request(endpoint, auth_user=auth_user)
        self.assertStatusEqual(resp, status.HTTP_200_OK)
        self.assertEqual(len(resp.data), 1)
        self.assertEqual(resp.data[0]['uuid'], location.uuid)
        self.assertEqual(resp.data[0]['address1'], location.address1)
        self.assertEqual(resp.data[0]['address2'], location.address2)
        self.assertEqual(resp.data[0]['zip_code'], location.zip_code)
        self.assertEqual(resp.data[0]['voivodeship'], location.voivodeship)
        self.assertEqual(resp.data[0]['city'], location.city)

        return resp

    def test_list_organisation_locations(self, auth_user=None):
        location = self.create_organisation_location(organisation=self.organisation)
        resp = self._test_list_locations(
            f'/api/v1/organisations/{self.organisation.uuid}/locations/',
            location,
            auth_user
        )
        self.assertEqual(resp.data[0]['organisation'], self.organisation.uuid)

    def test_list_user_locations(self, auth_user=None):
        location = self.create_user_location(user=self.user)
        resp = self._test_list_locations(
            f'/api/v1/users/{self.user.uuid}/locations/',
            location,
            auth_user
        )
        self.assertEqual(resp.data[0]['user'], self.user.uuid)

    def _create_employee_with_permission(self, permission_codename):
        employee = self.create_employee()
        self.create_user_organisation(employee.user, self.organisation)
        self.create_employee_permission(employee, self.organisation, permission_codename)

        return employee

    def test_list_organisation_locations_as_employee(self):
        employee = self._create_employee_with_permission('view_organisation_location')
        self.test_list_organisation_locations(auth_user=employee.user)

    def test_list_user_locations_as_employee(self):
        self.create_user_organisation(self.user, self.organisation)
        employee = self._create_employee_with_permission('view_user_location')
        self.test_list_user_locations(auth_user=employee.user)

    def _create_owner(self):
        owner, _ = self.create_user()
        self.create_user_organisation(owner, self.organisation, is_owner=True)

        return owner

    def test_list_organisation_locations_as_owner(self):
        self.test_list_organisation_locations(auth_user=self._create_owner())

    def test_list_user_locations_as_owner(self):
        self.create_user_organisation(self.user, self.organisation)
        self.test_list_organisation_locations(auth_user=self._create_owner())
