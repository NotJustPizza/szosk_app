from rest_framework import status
from main.tests.utils.cases import ViewSetTestCase


class OrganisationViewSetTestCase(ViewSetTestCase):
    def setUp(self):
        super().setUp()
        self.user, _ = self.create_user()
        self.organisation = self.create_organisation()

    def test_list_organisations(self):
        response = self.get_request('/api/v1/organisations/')
        organisation = response.data[0]

        self.assertStatusEqual(response, status.HTTP_200_OK)
        self.assertEqual(organisation['uuid'], self.organisation.uuid)
        self.assertEqual(organisation['name'], self.organisation.name)
        self.assertNotIn('default_billing', organisation)

    def test_list_organisations_for_user(self):
        self.create_user_organisation(self.user, self.organisation)
        # Additional organisation to check if only one was returned
        self.create_organisation()

        response = self.get_request(f'/api/v1/organisations/?user={self.user.uuid}')
        organisation = response.data[0]

        self.assertStatusEqual(response, status.HTTP_200_OK)
        self.assertEqual(len(response.data), 1)
        self.assertEqual(organisation['uuid'], self.organisation.uuid)
        self.assertEqual(organisation['name'], self.organisation.name)
        self.assertNotIn('default_billing', organisation)
