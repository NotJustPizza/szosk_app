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
        resp = self._login_request_helper()
        self.assertStatusEqual(resp, status.HTTP_200_OK)
        self.assertEqual(
            datetime.strptime(resp.data['expiry'], '%Y-%m-%dT%H:%M:%S.%fZ').replace(microsecond=0),
            datetime.now().replace(microsecond=0) + timedelta(hours=1)
        )

    # Test if we can access pages with proper token
    def test_authorized_request(self):
        token = self._login_request_helper().data['token']
        resp = self.get_request('/api/v1/', token=token)
        self.assertStatusEqual(resp, status.HTTP_200_OK)

    # Test if root page returns 401 without token
    @prevent_request_warnings
    def test_unauthorized_request(self):
        resp = self.get_request('/api/v1/')
        self.assertStatusEqual(resp, status.HTTP_401_UNAUTHORIZED)

    def test_logout_action(self):
        resp = self._logout_request_helper(logout_all=False)
        self.assertStatusEqual(resp, status.HTTP_204_NO_CONTENT)
        self.test_unauthorized_request()

    def test_logout_all_action(self):
        resp = self._logout_request_helper(logout_all=True)
        self.assertStatusEqual(resp, status.HTTP_204_NO_CONTENT)
        self.test_unauthorized_request()

    # TODO: Add more scenarios (failing ones and corner cases)
    def test_reset_password_using_pesel_action(self):
        resp = self.post_request(
            '/api/v1/actions/password/reset/',
            data={
                'pesel': self.user.pesel
            }
        )
        self.assertStatusEqual(resp, status.HTTP_201_CREATED)
        self.assertIn('message', resp.data)
        self.assertTrue(ResetToken.objects.filter(user=self.user).exists())

    def test_reset_password_using_email_action(self):
        resp = self.post_request(
            '/api/v1/actions/password/reset/',
            data={
                'email': self.user.email
            }
        )
        self.assertStatusEqual(resp, status.HTTP_201_CREATED)
        self.assertIn('message', resp.data)
        self.assertTrue(ResetToken.objects.filter(user=self.user).exists())

    def test_new_password_action(self):
        token = self.create_reset_token(self.user)
        password = self.fake.password()

        resp = self.post_request(
            f'/api/v1/actions/password/new/{token.token}',
            data={
                'password': password
            }
        )

        self.assertStatusEqual(resp, status.HTTP_201_CREATED)
        self.assertIn('message', resp.data)

        # Adjust password to new one and rerun login test
        self.user_password = password
        self.test_login_action()


class UserViewSetTestCase(ViewSetTestCase):
    def setUp(self):
        super().setUp()
        self.superuser, _ = self.create_superuser()

    def test_create_user(self):
        name, surname = self.fake.name_tuple()

        resp, new_user = self.post_request_with_object_asserts('/api/v1/users/', User, data={
            'pesel': self.fake.ssn(),
            'name': name,
            'surname': surname,
            'email': self.fake.email(),
        }, auth_user=self.superuser)

        self.assertEqual(new_user.created_by, self.superuser)

    def test_retrieve_user(self):
        resp = self.get_request(f'/api/v1/users/{self.superuser.uuid}/', auth_user=self.superuser)

        self.assertStatusEqual(resp, status.HTTP_200_OK)
        self.assertEqual(resp.data['uuid'], self.superuser.uuid)
        self.assertEqual(resp.data['pesel'], self.superuser.pesel)

    def test_list_users(self, filters=None, auth_user=None):
        if auth_user is None:
            auth_user = self.superuser

        resp = self.get_request(f'/api/v1/users/{self.create_filters_query(filters)}', auth_user=auth_user)

        self.assertStatusEqual(resp, status.HTTP_200_OK)
        self.assertEqual(len(resp.data), 1)
        self.assertEqual(resp.data[0]['uuid'], self.superuser.uuid)

        if auth_user.is_superuser:
            self.assertIn('pesel', resp.data[0])
        else:
            self.assertNotIn('pesel', resp.data[0])

        return resp

    def test_list_users_with_student_profile_filter(self):
        self.create_user()
        profile = self.create_student(self.superuser)
        resp = self.test_list_users(filters={'has_student_profile': 'true'})
        self.assertEqual(resp.data[0]['student_profile'], profile.uuid)

    def test_list_users_with_employee_profile_filter(self):
        self.create_user()
        profile = self.create_employee(self.superuser)
        resp = self.test_list_users(filters={'has_employee_profile': 'true'})
        self.assertEqual(resp.data[0]['employee_profile'], profile.uuid)

    def test_list_users_with_instructor_profile_filter(self):
        self.create_user()
        profile = self.create_instructor(self.superuser)
        resp = self.test_list_users(filters={'has_instructor_profile': 'true'})
        self.assertEqual(resp.data[0]['instructor_profile'], profile.uuid)

