from rest_framework import status
from main.tests.utils.cases import ViewSetTestCase


class OrganisationViewSetTestCase(ViewSetTestCase):
    def setUp(self):
        super().setUp()
        self.user, _ = self.create_user()
        self.organisation = self.create_organisation()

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
