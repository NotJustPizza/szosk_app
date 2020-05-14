from datetime import datetime, timedelta
from rest_framework import status
from rest_framework.response import Response
from rest_framework.test import force_authenticate
from ..views import LoginView, UserViewSet
from ..models import User
from .utils.cases import ViewTestCase, ViewSetTestCase
from .utils.decorators import prevent_request_warnings


class AuthActionsTestCase(ViewTestCase):
    @classmethod
    def setUpTestData(cls) -> None:
        super().setUpTestData()
        cls.user, cls.user_password = cls.create_user()

    def _login_request_helper(self) -> Response:
        return self.client_post('/api/v1/actions/login/', data={
            'username': self.user.pesel,
            'password': self.user_password
        })

    def _logout_request_helper(self, logout_all: bool) -> Response:
        token = self._login_request_helper().data['token']

        if logout_all is True:
            endpoint = '/api/v1/actions/logout/'
        else:
            endpoint = '/api/v1/actions/logout-all/'

        return self.client_post(endpoint, token=token)

    def test_login_action(self):
        response = self._login_request_helper()
        self.assertEqual(response.status_code, status.HTTP_200_OK)
        self.assertEqual(
            datetime.strptime(response.data['expiry'], '%Y-%m-%dT%H:%M:%S.%fZ').replace(microsecond=0),
            datetime.now().replace(microsecond=0) + timedelta(hours=1)
        )

    # Test if we can access pages with proper token
    def test_authorized_request(self):
        token = self._login_request_helper().data['token']
        response = self.client_get('/api/v1/', token=token)
        self.assertEqual(response.status_code, status.HTTP_200_OK)

    # Test if root page returns 401 without token
    @prevent_request_warnings
    def test_unauthorized_request(self):
        response = self.client_get('/api/v1/')
        self.assertEqual(response.status_code, status.HTTP_401_UNAUTHORIZED)

    def test_logout_action(self):
        response = self._logout_request_helper(logout_all=False)
        self.assertEqual(response.status_code, status.HTTP_204_NO_CONTENT)
        self.test_unauthorized_request()

    def test_logout_all_action(self):
        response = self._logout_request_helper(logout_all=True)
        self.assertEqual(response.status_code, status.HTTP_204_NO_CONTENT)
        self.test_unauthorized_request()


class UserViewSetTestCase(ViewSetTestCase):
    viewset_cls = UserViewSet

    def setUp(self):
        super().setUp()
        self.user, _ = self.create_user()
        self.superuser, _ = self.create_user()
        self.superuser.is_superuser = True
        self.superuser.save()

    def _list_users_request_helper(self, user):
        return self.client_get('/api/v1/users/', auth_user=user)

    def test_list_users(self) -> None:
        response = self._list_users_request_helper(self.user)

        self.assertEqual(response.status_code, status.HTTP_200_OK)
        self.assertEqual(len(response.data), 1)
        self.assertEqual(response.data[0]['uuid'], self.user.uuid)
        # Check if pesel field is not included
        self.assertNotIn('pesel', response.data[0])

    def test_list_users_as_superuser(self):
        response = self._list_users_request_helper(self.superuser)

        self.assertEqual(response.status_code, status.HTTP_200_OK)
        self.assertEqual(len(response.data), 2)
        # Check if pesel field is included
        self.assertIn('pesel', response.data[0])

    def test_create_user_as_superuser(self):
        name, surname = self.fake.name_tuple()
        pesel = self.fake.pesel()
        email = self.fake.email()

        response = self.client_post('/api/v1/users/', auth_user=self.superuser, data={
            'pesel': pesel,
            'name': name,
            'surname': surname,
            'email': email,
        })

        new_user = User.objects.get(id=response.data['uuid'])

        self.assertEqual(response.status_code, status.HTTP_201_CREATED)
        #self.assertEqual(new_user.pesel, pesel)
        self.assertEqual(new_user.name, name)
        self.assertEqual(new_user.surname, surname)
        self.assertEqual(new_user.email, email)
        self.assertEqual(new_user.created_by, self.superuser)
