from random import randint
from rest_framework import status
from main.tests.utils.cases import ViewSetTestCase
from ..models import Organisation


class OrganisationViewSetTestCase(ViewSetTestCase):
    def setUp(self):
        super().setUp()
        self.user, _ = self.create_user()
        self.organisation = Organisation.objects.create(
            # TODO: Create generator for names
            name='My Organisation',
            default_billing=randint(0, 9999)
        )

    def test_list_organisations(self):
        response = self.get_request('/api/v1/organisations/')
        organisation = response.data[0]

        self.assertEqual(response.status_code, status.HTTP_200_OK)
        self.assertEqual(organisation['uuid'], self.organisation.uuid)
        self.assertEqual(organisation['name'], self.organisation.name)
        self.assertNotIn('default_billing', organisation)
