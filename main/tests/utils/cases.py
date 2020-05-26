from django.test import TestCase as DjangoTestCase
from django.core.exceptions import ValidationError
from rest_framework import status
from rest_framework.test import APIClient, APIRequestFactory
from faker import Faker
from faker_e164.providers import E164Provider
from ...models import User
from .fake import PasswordProvider, PeselProvider, NameProvider


class BaseTestCase(DjangoTestCase):
    fake = Faker()

    @classmethod
    def setUpClass(cls) -> None:
        # Add providers to our faker
        cls.fake.add_provider(E164Provider)
        cls.fake.add_provider(PasswordProvider)
        cls.fake.add_provider(PeselProvider)
        cls.fake.add_provider(NameProvider)
        super().setUpClass()

    @classmethod
    def create_user(cls) -> tuple:
        name, surname = cls.fake.name_tuple()
        password = cls.fake.password()

        user = User(
            pesel=cls.fake.pesel(),
            password=password,
            email=cls.fake.email(),
            phone=cls.fake.e164(),
            name=name,
            surname=surname,
            # We need user to be active in order to perform operations
            is_active=True,
            # Disabled, as we generate it programmatically
            created_by=None
        )

        user.set_password(password)
        user.full_clean()
        user.save()

        return user, password


class ModelTestCase(BaseTestCase):
    def assertFieldRaises(self, obj, field_name: str, field_value) -> None:
        setattr(obj, field_name, field_value)
        self.assertRaises(ValidationError, obj.full_clean)


class ViewTestCase(BaseTestCase):
    @classmethod
    def setUpTestData(cls) -> None:
        cls.factory = APIRequestFactory()
        super().setUpTestData()

    @classmethod
    def view_request(cls, view_cls, request, actions=None):
        if actions is not None:
            view = view_cls.as_view(actions=actions)
        else:
            view = view_cls.as_view()
        return view(request)

    @classmethod
    def create_client(cls, **kwargs):
        client = APIClient()
        if 'token' in kwargs.keys():
            client.credentials(HTTP_AUTHORIZATION='Token ' + kwargs['token'])
        elif 'auth_user' in kwargs.keys():
            client.force_authenticate(kwargs['auth_user'])
        return client

    @classmethod
    def get_request(cls, endpoint, **kwargs):
        return cls.create_client(**kwargs).get(endpoint, format='json')

    @classmethod
    def head_request(cls, endpoint, **kwargs):
        return cls.create_client(**kwargs).head(endpoint, format='json')

    @classmethod
    def options_request(cls, endpoint, **kwargs):
        return cls.create_client(**kwargs).options(endpoint, format='json')

    @classmethod
    def post_request(cls, endpoint, data=None, **kwargs):
        return cls.create_client(**kwargs).post(endpoint, data=data, format='json')

    def post_request_with_object_asserts(
            self,
            endpoint: str,
            obj_cls,
            data: dict,
            skip_asserts: list = None,
            only_asserts: list = None,
            **kwargs: dict
    ):
        response = self.post_request(endpoint, data=data, **kwargs)

        self.assertEqual(response.status_code, status.HTTP_201_CREATED)

        obj = obj_cls.objects.get(id=response.data['uuid'])

        for key, value in data.items():
            if only_asserts is None or key in only_asserts:
                if skip_asserts is None or key not in skip_asserts:
                    self.assertEqual(getattr(obj, key), value)

        return response, obj


class ViewSetTestCase(ViewTestCase):
    default_actions = {
        'get': 'retrieve',
        'put': 'create',
        'post': 'update',
        'patch': 'partial_update',
        'delete': 'destroy'
    }

    @classmethod
    def view_request(cls, view_cls, request, override_actions=None):

        actions = cls.default_actions.copy()

        if override_actions is not None:
            for key, value in override_actions.items():
                actions[key] = value

        return super().view_request(view_cls, request, actions)
