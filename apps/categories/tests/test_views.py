from rest_framework import status
from main.tests.utils.cases import ViewSetTestCase
from ..models import Category


# TODO: Add Trailers to tests
class CategoryViewSetTestCase(ViewSetTestCase):
    def setUp(self):
        super().setUp()
        self.superuser, _ = self.create_superuser()
        self.category = self.create_category()

    def test_create_category(self):
        self.post_request_with_object_asserts(
            f'/api/v1/categories/',
            Category,
            data={
                'name': self.fake.category()
            },
            auth_user=self.superuser
        )

    def test_list_categories(self, filters=None, auth_user=None):
        if auth_user is None:
            auth_user = self.superuser

        if filters is not None:
            # We need additional category to check if filter works
            self.create_category()

            filters_query = '?'

            for key, value in filters.items():
                filters_query += f'{key}={value.uuid}&'
        else:
            filters_query = ''

        response = self.get_request(f'/api/v1/categories/{filters_query}', auth_user=auth_user)
        self.assertStatusEqual(response, status.HTTP_200_OK)
        self.assertEqual(len(response.data), 1)
        self.assertEqual(response.data[0]['uuid'], self.category.uuid)
        self.assertEqual(response.data[0]['name'], self.category.name)

        return response

    def test_list_organisation_categories(self):
        organisation = self.create_organisation()
        self.create_organisation_category(organisation, self.category)

        self.test_list_categories(filters={'organisation': organisation})

    def test_list_instructor_categories(self):
        instructor = self.create_instructor()
        self.create_instructor_category(instructor, self.category)

        self.test_list_categories(filters={'instructor': instructor})
