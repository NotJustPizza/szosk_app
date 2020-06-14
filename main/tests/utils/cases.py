from dateutil import tz
from django.test import TestCase as DjangoTestCase
from django.core.exceptions import ValidationError
from django.contrib.auth.models import Permission
from localflavor.pl.pl_voivodeships import VOIVODESHIP_CHOICES
from rest_framework import status
from rest_framework.test import APIClient, APIRequestFactory
from apps.permissions.models import EmployeePermission
from apps.categories.models import Category, OrganisationCategory, InstructorCategory
from apps.organisations.models import Organisation, UserOrganisation
from apps.locations.models import Location
from apps.groups.models import LectureGroup, StudentLectureGroup
from apps.students.models import StudentProfile
from apps.employees.models import EmployeeProfile
from apps.instructors.models import InstructorProfile
from apps.vehicles.models import Vehicle
from apps.drives.models import Drive
from ..utils.fake import fake
from ...settings import TIME_ZONE
from ...models import BaseModel, User, ResetToken


class BaseTestCase(DjangoTestCase):
    fake = fake

    @classmethod
    def _create_model_instance(cls, model_cls, **data):
        instance = model_cls(
            **data,
            # Disabled, as we generate it programmatically
            created_by=None
        )

        instance.full_clean()
        instance.save()

        return instance

    @classmethod
    def create_organisation(cls):
        return cls._create_model_instance(
            Organisation,
            name=cls.fake.company(),
            default_billing=cls.fake.pyint(0, 9999),
            is_active=True
        )

    @classmethod
    def create_user(cls) -> tuple:
        name, surname = cls.fake.name_tuple()
        password = cls.fake.password()

        user = User(
            pesel=cls.fake.ssn(),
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

    @classmethod
    def create_user_organisation(cls, user=None, organisation=None, is_owner=False):
        if user is None:
            user = cls.create_user()
        if organisation is None:
            organisation = cls.create_organisation()

        return cls._create_model_instance(
            UserOrganisation,
            user=user,
            organisation=organisation,
            is_owner=is_owner
        )

    @classmethod
    def create_reset_token(cls, user):
        return cls._create_model_instance(
            ResetToken,
            user=user
        )

    @classmethod
    def create_superuser(cls):
        user, password = cls.create_user()
        user.is_superuser = True
        user.save()

        return user, password

    @classmethod
    def create_student(cls):
        user, _ = cls.create_user()
        return cls._create_model_instance(
            StudentProfile,
            user=user,
            pkk=cls.fake.pkk()
        )

    @classmethod
    def create_lecture_group(cls, organisation=None, category=None):
        if organisation is None:
            organisation = cls.create_organisation()
        if category is None:
            category = cls.create_category()
        return cls._create_model_instance(
            LectureGroup,
            name=cls.fake.text(max_nb_chars=20),
            organisation=organisation,
            category=category,
            is_active=True
        )

    @classmethod
    def create_student_lecture_group(cls, student=None, group=None):
        if student is None:
            student = cls.create_student()
        if group is None:
            group = cls.create_lecture_group()
        return cls._create_model_instance(
            StudentLectureGroup,
            student=student,
            group=group
        )

    @classmethod
    def create_employee(cls):
        user, _ = cls.create_user()
        return cls._create_model_instance(
            EmployeeProfile,
            user=user,
            position=cls.fake.job()
        )

    @classmethod
    def create_employee_permission(cls, employee, organisation, permission_codename):
        return cls._create_model_instance(
            EmployeePermission,
            employee=employee,
            organisation=organisation,
            permission=Permission.objects.get(codename=permission_codename)
        )

    @classmethod
    def create_instructor(cls):
        employee = cls.create_employee()
        return cls._create_model_instance(
            InstructorProfile,
            employee=employee,
            irn=cls.fake.irn()
        )

    @classmethod
    def create_category(cls):
        # Workaround to fix conflicts caused by small categories list
        for i in range(10):
            try:
                return cls._create_model_instance(
                    Category,
                    name=cls.fake.category(),
                    is_active=True
                )
            except ValidationError:
                pass
        raise Exception("Our awesome code wasn't able to create new unique category.")

    @classmethod
    def create_organisation_category(cls, organisation=None, category=None):
        if organisation is None:
            organisation = cls.create_organisation()
        if category is None:
            category = cls.create_category()

        return cls._create_model_instance(
            OrganisationCategory,
            organisation=organisation,
            category=category,
            is_active=True
        )

    @classmethod
    def create_instructor_category(cls, instructor=None, category=None):
        if instructor is None:
            instructor = cls.create_instructor()
        if category is None:
            category = cls.create_category()

        return cls._create_model_instance(
            InstructorCategory,
            instructor=instructor,
            category=category,
            is_active=True
        )

    @classmethod
    def create_vehicle(cls, organisation=None, category=None):
        if organisation is None:
            organisation = cls.create_organisation()
        if category is None:
            category = cls.create_category()

        return cls._create_model_instance(
            Vehicle,
            name=cls.fake.vehicle_year_make_model(),
            organisation=organisation,
            category=category
        )

    @classmethod
    def create_drive(cls, organisation=None, instructor=None, student=None, vehicle=None, category=None):
        if organisation is None:
            organisation = cls.create_organisation()
        if instructor is None:
            instructor = cls.create_instructor()
        if student is None:
            student = cls.create_student()
        if vehicle is None:
            vehicle = cls.create_vehicle(organisation)
        if category is None:
            category = cls.create_category()

        return cls._create_model_instance(
            Drive,
            organisation=organisation,
            instructor=instructor,
            student=student,
            vehicle=vehicle,
            category=category,
            # Output value is returned with timezone, so we need to set it here as well
            # TODO: Ensure that end_date is later thant start_date
            start_date=cls.fake.date_time(tzinfo=tz.gettz(TIME_ZONE)),
            end_date=cls.fake.date_time(tzinfo=tz.gettz(TIME_ZONE))
        )

    @classmethod
    def _create_location(cls, **additional_data):
        address = cls.fake.address().split('\n')
        return cls._create_model_instance(
            Location,
            address1=address[0],
            address2=address[1],
            zip_code=cls.fake.postcode(),
            voivodeship=cls.fake.random_element(VOIVODESHIP_CHOICES)[0],
            city=cls.fake.city(),
            **additional_data
        )

    @classmethod
    def create_user_location(cls, user=None):
        if user is None:
            user = cls.create_user()
        return cls._create_location(user=user)

    @classmethod
    def create_organisation_location(cls, organisation=None):
        if organisation is None:
            organisation = cls.create_organisation()
        return cls._create_location(organisation=organisation)


class ModelTestCase(BaseTestCase):
    def assertFieldRaises(self, obj, field_name: str, field_value) -> None:
        setattr(obj, field_name, field_value)
        self.assertRaises(ValidationError, obj.full_clean)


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
        resp = self.post_request(endpoint, data=data, **kwargs)

        self.assertStatusEqual(resp, status.HTTP_201_CREATED)

        obj = obj_cls.objects.get(id=resp.data['uuid'])

        for key, value in data.items():
            if only_asserts is None or key in only_asserts:
                if skip_asserts is None or key not in skip_asserts:
                    field = getattr(obj, key)

                    # If field is related object then get it's uuid for comparison
                    if isinstance(field, BaseModel):
                        field = field.uuid

                    self.assertEqual(field, value)

        return resp, obj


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
