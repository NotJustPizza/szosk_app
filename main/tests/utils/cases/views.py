from rest_framework import status
from rest_framework.test import APIClient, APIRequestFactory
from ....models import BaseModel
from .base import BaseTestCase


class ViewTestCase(BaseTestCase):
    @classmethod
    def setUpTestData(cls) -> None:
        cls.factory = APIRequestFactory()
        super().setUpTestData()

    # Dedicated for response status codes with better error message
    def assertStatusEqual(self, response, code):
        try:
            self.assertEqual(response.status_code, code)
        except AssertionError:
            raise AssertionError(f'Bad status code: {response.status_code} with data: {response.data}')

    def assertCompareDictWithObject(self, dictionary, obj, mapping):
        for dict_name, method_name in mapping.items():
            obj_value = obj
            for name in method_name.split('.'):
                obj_value = getattr(obj_value, name)
            dict_value = dictionary
            for name in dict_name.split('.'):
                dict_value = dict_value[name]

            self.assertEqual(dict_value, obj_value)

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

    @classmethod
    def patch_request(cls, endpoint, data=None, **kwargs):
        return cls.create_client(**kwargs).patch(endpoint, data=data, format='json')

    @classmethod
    def put_request(cls, endpoint, data=None, **kwargs):
        return cls.create_client(**kwargs).put(endpoint, data=data, format='json')

    def _request_with_object_asserts(
            self,
            function_name: str,
            expected_status,
            endpoint: str,
            obj_cls,
            data: dict,
            skip_asserts: list = None,
            only_asserts: list = None,
            **kwargs: dict
    ):
        resp = getattr(self, function_name)(endpoint, data=data, **kwargs)

        self.assertStatusEqual(resp, expected_status)

        try:
            obj = obj_cls.objects.get(id=resp.data['uuid'])
        # For profiles that have different primary key
        except KeyError:
            try:
                obj = obj_cls.objects.get(user=resp.data['user'])
            except KeyError:
                obj = obj_cls.objects.get(employee=resp.data['employee'])

        for key, value in data.items():
            if only_asserts is None or key in only_asserts:
                if skip_asserts is None or key not in skip_asserts:
                    field = getattr(obj, key)

                    # If field is related object then get it's uuid for comparison
                    if isinstance(field, BaseModel):
                        field = field.uuid

                    self.assertEqual(field, value)

        return resp, obj

    def post_request_with_object_asserts(self, *args, **kwargs):
        return self._request_with_object_asserts('post_request', status.HTTP_201_CREATED, *args, **kwargs)

    def patch_request_with_object_asserts(self, *args, **kwargs):
        return self._request_with_object_asserts('patch_request', status.HTTP_200_OK, *args, **kwargs)

    def put_request_with_object_asserts(self, *args, **kwargs):
        return self._request_with_object_asserts('put_request', status.HTTP_200_OK, *args, **kwargs)

    @staticmethod
    def create_filters_query(filters):
        if filters is not None:
            filters_query = '?'

            for key, value in filters.items():
                if isinstance(value, BaseModel):
                    value = value.uuid
                filters_query += f'{key}={value}&'
        else:
            filters_query = ''

        return filters_query
