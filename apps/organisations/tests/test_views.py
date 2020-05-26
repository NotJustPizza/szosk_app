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
