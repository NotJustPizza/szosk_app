from localflavor.pl.pl_voivodeships import VOIVODESHIP_CHOICES
from rest_framework import status
from main.tests.utils.cases import ViewSetTestCase
from ..models import Organisation, UserOrganisation


class OrganisationViewSetTestCase(ViewSetTestCase):
    def setUp(self):
        super().setUp()
        self.user, _ = self.create_user()
        self.superuser, _ = self.create_superuser()
        self.organisation = self.create_organisation()
        self.category = self.create_category()

    def test_create_organisation(self):
        default_billing = self.fake.pyint(1, 9999)
        address = self.fake.address().split('\n')

        resp, organisation = self.post_request_with_object_asserts(
            f'/api/v1/organisations/',
            Organisation,
            data={
                'name': self.fake.company(),
                # TODO: Add proper NIP generator
                'nip': str(self.fake.pyint(0, 10 ** 10 - 1)).zfill(10),
                'email': self.fake.email(),
                'phone': self.fake.e164(),
                'default_billing': default_billing,
                'primary_location': {
                    'address1': address[0],
                    'address2': address[1],
                    'zip_code': self.fake.postcode(),
                    'voivodeship': self.fake.random_element(VOIVODESHIP_CHOICES)[0],
                    'city': self.fake.city(),
                },
                'categories': [
                    self.category.uuid
                ],
                'work_days': self.fake.work_days()
            },
            skip_asserts=['primary_location', 'categories', 'work_days'],
            auth_user=self.superuser
        )

        self.assertTrue(resp.data['categories'][0], self.category.uuid)
        self.assertEqual(len(resp.data['work_days']), organisation.work_days.count())
        self.assertEqual(resp.data['uuid'], organisation.uuid)
        self.assertEqual(organisation.created_by, self.superuser)

    def test_list_organisations(self):
        resp = self.get_request('/api/v1/organisations/')
        organisation = resp.data[0]

        self.assertStatusEqual(resp, status.HTTP_200_OK)
        self.assertEqual(organisation['uuid'], self.organisation.uuid)
        self.assertEqual(organisation['name'], self.organisation.name)
        self.assertNotIn('default_billing', organisation)

    def test_list_organisations_for_user(self):
        self.create_user_organisation(self.user, self.organisation)
        # Additional organisation to check if only one was returned
        self.create_organisation()

        resp = self.get_request(f'/api/v1/organisations/?user={self.user.uuid}')
        organisation = resp.data[0]

        self.assertStatusEqual(resp, status.HTTP_200_OK)
        self.assertEqual(len(resp.data), 1)
        self.assertEqual(organisation['uuid'], self.organisation.uuid)
        self.assertEqual(organisation['name'], self.organisation.name)
        self.assertNotIn('default_billing', organisation)


class UserOrganisationViewSetTestCase(ViewSetTestCase):
    def setUp(self):
        super().setUp()
        self.user, _ = self.create_user()
        self.superuser, _ = self.create_superuser()
        self.organisation = self.create_organisation()

    def test_create_userorganisation(self, filters=None):
        resp, user_organisation = self.post_request_with_object_asserts(
            f'/api/v1/user-organisations/',
            UserOrganisation,
            data={
                'user': self.user.uuid,
                'organisation': self.organisation.uuid,
                'work_days': self.fake.work_days()
            },
            skip_asserts=['work_days'],
            auth_user=self.superuser
        )
        self.assertEqual(len(resp.data['work_days']), user_organisation.work_days.count())

    def test_list_userorganisations(self, filters=None):
        self.create_user_organisation(self.user, self.organisation)
        resp = self.get_request(f'/api/v1/user-organisations/{self.create_filters_query(filters)}', auth_user=self.superuser)
        user_organisation = resp.data[0]

        self.assertStatusEqual(resp, status.HTTP_200_OK)
        self.assertEqual(len(resp.data), 1)
        self.assertEqual(user_organisation['organisation'], self.organisation.uuid)
        self.assertEqual(user_organisation['user'], self.user.uuid)
        self.assertTrue(user_organisation['is_active'])

    def test_list_userorganisations_for_user(self):
        self.create_user_organisation()
        self.test_list_userorganisations(filters={'user': self.user})

    def test_list_userorganisations_for_organisation(self):
        self.create_user_organisation()
        self.test_list_userorganisations(filters={'organisation': self.organisation})
