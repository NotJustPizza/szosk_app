from datetime import datetime, timedelta
from rest_framework import status
from rest_framework.response import Response
from ..models import User, ResetToken
from .utils.cases import ViewTestCase, ViewSetTestCase
from .utils.decorators import prevent_request_warnings


class AuthActionsViewsTestCase(ViewTestCase):
    @classmethod
    def setUpTestData(cls) -> None:
        super().setUpTestData()
        cls.user, cls.user_password = cls.create_user()

    def _login_request_helper(self) -> Response:
        return self.post_request('/api/v1/actions/login/', data={
            'username': self.user.pesel,
            'password': self.user_password
        })

    def _logout_request_helper(self, logout_all: bool) -> Response:
        token = self._login_request_helper().data['token']

        if logout_all is True:
            endpoint = '/api/v1/actions/logout/'
        else:
            endpoint = '/api/v1/actions/logout-all/'

        return self.post_request(endpoint, token=token)

    def test_login_action(self):
        response = self._login_request_helper()
        self.assertStatusEqual(response, status.HTTP_200_OK)
        self.assertEqual(
            datetime.strptime(response.data['expiry'], '%Y-%m-%dT%H:%M:%S.%fZ').replace(microsecond=0),
            datetime.now().replace(microsecond=0) + timedelta(hours=1)
        )

    # Test if we can access pages with proper token
    def test_authorized_request(self):
        token = self._login_request_helper().data['token']
        response = self.get_request('/api/v1/', token=token)
        self.assertStatusEqual(response, status.HTTP_200_OK)

    # Test if root page returns 401 without token
    @prevent_request_warnings
    def test_unauthorized_request(self):
        response = self.get_request('/api/v1/')
        self.assertStatusEqual(response, status.HTTP_401_UNAUTHORIZED)

    def test_logout_action(self):
        response = self._logout_request_helper(logout_all=False)
        self.assertStatusEqual(response, status.HTTP_204_NO_CONTENT)
        self.test_unauthorized_request()

    def test_logout_all_action(self):
        response = self._logout_request_helper(logout_all=True)
        self.assertStatusEqual(response, status.HTTP_204_NO_CONTENT)
        self.test_unauthorized_request()

    # TODO: Add more scenarios (failing ones and corner cases)
    def test_reset_password_using_pesel_action(self):
        response = self.post_request(
            '/api/v1/actions/password/reset/',
            data={
                'pesel': self.user.pesel
            }
        )
        self.assertStatusEqual(response, status.HTTP_201_CREATED)
        self.assertIn('message', response.data)
        self.assertTrue(ResetToken.objects.filter(user=self.user).exists())

    def test_reset_password_using_email_action(self):
        response = self.post_request(
            '/api/v1/actions/password/reset/',
            data={
                'email': self.user.email
            }
        )
        self.assertStatusEqual(response, status.HTTP_201_CREATED)
        self.assertIn('message', response.data)
        self.assertTrue(ResetToken.objects.filter(user=self.user).exists())

    def test_new_password_action(self):
        token = self.create_reset_token(self.user)
        password = self.fake.password()

        response = self.post_request(
            f'/api/v1/actions/password/new/{token.token}',
            data={
                'password': password
            }
        )

        self.assertStatusEqual(response, status.HTTP_201_CREATED)
        self.assertIn('message', response.data)

        # Adjust password to new one and rerun login test
        self.user_password = password
        self.test_login_action()


class UserViewSetTestCase(ViewSetTestCase):
    def setUp(self):
        super().setUp()
        self.user, _ = self.create_user()
        self.other_user, _ = self.create_user()
        self.superuser, _ = self.create_superuser()

    def _list_users_request_helper(self, user):
        return self.get_request('/api/v1/users/', auth_user=user)

    def test_list_users(self) -> None:
        response = self._list_users_request_helper(self.user)

        self.assertStatusEqual(response, status.HTTP_200_OK)
        self.assertEqual(len(response.data), 1)
        self.assertEqual(response.data[0]['uuid'], self.user.uuid)
        # Check if pesel field is included
        self.assertNotIn('pesel', response.data[0])

    def test_retrieve_user(self):
        response = self.get_request(f'/api/v1/users/{self.user.uuid}/', auth_user=self.user)

        self.assertStatusEqual(response, status.HTTP_200_OK)
        self.assertEqual(response.data['uuid'], self.user.uuid)
        self.assertEqual(response.data['pesel'], self.user.pesel)

    def test_list_users_as_superuser(self):
        response = self._list_users_request_helper(self.superuser)

        self.assertStatusEqual(response, status.HTTP_200_OK)
        self.assertEqual(len(response.data), 3)
        # Check if pesel field is included
        self.assertIn('pesel', response.data[0])

    def test_create_user_as_superuser(self):
        name, surname = self.fake.name_tuple()

        response, new_user = self.post_request_with_object_asserts('/api/v1/users/', User, data={
            'pesel': self.fake.pesel(),
            'name': name,
            'surname': surname,
            'email': self.fake.email(),
        }, auth_user=self.superuser)

        self.assertEqual(new_user.created_by, self.superuser)
