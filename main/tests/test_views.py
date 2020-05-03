import json
import uuid
from django.urls import reverse
from rest_framework.test import APIClient
from main.models import User
from main.tests.cases import BaseTestCase


class ViewTestCase(BaseTestCase):
    def create_user_helper(self, method_name: str) -> User:
        name, surname = self.fake.name_tuple()
        pesel = self.fake.pesel()
        password = self.fake.password()
        email = self.fake.email()
        phone = self.fake.e164()
        method = getattr(User.objects, method_name)
        user = method(
            pesel=pesel,
            password=password,
            email=email,
            phone=phone,
            name=name,
            surname=surname
        )
        return user, password

    def login_view_helper(self, is_super_user: bool = False) -> str:
        url = reverse('login')
        client = self.create_client_helper(False)
        user_method = "create_user"
        if is_super_user:
            user_method = "create_superuser"
        user, plaintext_password = self.create_user_helper(user_method)
        data = {'username': user.pesel, 'password': plaintext_password}
        request = client.post(url, data)

        return request

    def create_client_helper(self, is_authenticated: bool, is_super_user: bool = False) -> APIClient:
        client = APIClient()
        if is_authenticated:
            token = self.login_view_helper(is_super_user=is_super_user).data['token']
            client.credentials(HTTP_AUTHORIZATION='Token ' + token)

        return client


class LoginViewTestCase(ViewTestCase):
    def test_actions_login(self) -> None:
        request = self.login_view_helper()
        self.assertEqual(request.status_code, 200)


class LogoutViewTestCase(ViewTestCase):
    def __logout_view_helper(self, view_name: str) -> None:
        url = reverse(view_name)
        authenticated_client = self.create_client_helper(is_authenticated=True)
        authenticated_request = authenticated_client.post(url)
        self.assertEqual(authenticated_request.status_code, 204)

        authenticated_after_logout_request = authenticated_client.post(url)
        self.assertEqual(authenticated_after_logout_request.status_code, 401)

        unauthenticated_client = self.create_client_helper(is_authenticated=False)
        unauthenticated_request = unauthenticated_client.post(url)
        self.assertEqual(unauthenticated_request.status_code, 401)

    def test_actions_logout(self) -> None:
        self.__logout_view_helper('logout')

    def test_actions_logout_all(self) -> None:
        self.__logout_view_helper('logout-all')


class UserViewSetTestCase(ViewTestCase):
    def __users_view_get_by_id_helper(self, user_id: uuid) -> str:
        url = reverse('user-list')
        client = self.create_client_helper(is_authenticated=True, is_super_user=True)
        request = client.get(f'{url}{user_id}/')

        return request

    def __users_view_post_helper(self) -> [str, str]:
        url = reverse('user-list')
        client = self.create_client_helper(is_authenticated=True, is_super_user=True)
        name, surname = self.fake.name_tuple()
        data = {
            'phone': self.fake.e164(),
            'name': name,
            'surname': surname
        }

        request = client.post(url, json.dumps(data), content_type="application/json")

        return request, data

    def test_users_view_get(self) -> None:
        url = reverse('user-list')
        client = self.create_client_helper(is_authenticated=True)
        request = client.get(url)
        self.assertEqual(request.status_code, 200)
        self.assertEqual(len(request.data), 1)

        post_request, _ = self.__users_view_post_helper()
        after_post_request = client.get(url)

        # if is_superuser = False can access self only
        self.assertEqual(len(after_post_request.data), 1)

        super_user_client = self.create_client_helper(is_authenticated=True, is_super_user=True)
        after_post_super_user_request = super_user_client.get(url)

        # 2 created + client + super_user_client = 4
        self.assertEqual(len(after_post_super_user_request.data), 4)

    def test_users_view_post(self) -> None:
        user_objects_count_before_request = User.objects.count()
        request, data = self.__users_view_post_helper()

        # 1 created + client = 2
        self.assertEqual(user_objects_count_before_request + 2, User.objects.count())
        self.assertEqual(request.status_code, 201)
        self.assertEqual(request.data['name'], data['name'])

        created_user = User.objects.get(pk=request.data['uuid'])
        self.assertEqual(created_user.name, data['name'])
        self.assertEqual(created_user.surname, data['surname'])

        get_user_request = self.__users_view_get_by_id_helper(request.data['uuid'])
        self.assertEqual(get_user_request.data['name'], data['name'])

