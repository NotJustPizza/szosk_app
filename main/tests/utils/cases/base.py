from dateutil import tz
from django.test import TestCase as DjangoTestCase
from django.core.exceptions import ValidationError
from django.contrib.auth.models import Permission
from localflavor.pl.pl_voivodeships import VOIVODESHIP_CHOICES
from apps.payments.models import Billing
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
from apps.lectures.models import Lecture, LectureAttendance, LectureTopic
from ...utils.fake import fake
from ....settings import TIME_ZONE
from ....models import User, ResetToken


class BaseTestCase(DjangoTestCase):
    fake = fake

    @classmethod
    def _create_model_instance(cls, model_cls, **data):
        exclude_fields = data.pop('_unvalidated_fields', None)

        instance = model_cls(
            **data,
            # Disabled, as we generate it programmatically
            created_by=None
        )

        instance.full_clean(exclude=exclude_fields)
        instance.save()

        return instance

    @classmethod
    def create_organisation(cls):
        return cls._create_model_instance(
            Organisation,
            name=cls.fake.company(),
            # TODO: Add proper NIP generator
            nip=str(cls.fake.pyint(0, 10**10-1)).zfill(10),
            email=cls.fake.email(),
            phone=cls.fake.e164(),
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
            user, _ = cls.create_user()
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
    def create_student(cls, user=None):
        if user is None:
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
    def create_employee(cls, user=None):
        if user is None:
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
    def create_instructor(cls, user=None):
        employee = cls.create_employee(user)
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
    def create_lecture(cls, group=None, instructor=None):
        if group is None:
            group = cls.create_lecture_group()
        if instructor is None:
            instructor = cls.create_instructor()

        return cls._create_model_instance(
            Lecture,
            name=cls.fake.text(max_nb_chars=20),
            group=group,
            instructor=instructor,
            # Output value is returned with timezone, so we need to set it here as well
            # TODO: Ensure that end_date is later thant start_date
            start_date=cls.fake.date_time(tzinfo=tz.gettz(TIME_ZONE)),
            end_date=cls.fake.date_time(tzinfo=tz.gettz(TIME_ZONE))
        )

    @classmethod
    def create_lecture_attendance(cls, lecture=None, student=None):
        if lecture is None:
            lecture = cls.create_lecture()
        if student is None:
            student = cls.create_student()

        return cls._create_model_instance(
            LectureAttendance,
            lecture=lecture,
            student=student
        )

    @classmethod
    def create_lecture_topic(cls, name=None, category=None):
        if name is None:
            name = cls.fake.text(max_nb_chars=20)

        if category is None:
            category = cls.create_category()

        return cls._create_model_instance(
            LectureTopic,
            name=name,
            category=category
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

    @classmethod
    def create_billing(cls, organisation=None, student=None):
        if organisation is None:
            organisation = cls.create_organisation()
        if student is None:
            student = cls.create_student()

        return cls._create_model_instance(
            Billing,
            comment='Billing ' + str(cls.fake.pyint(0, 9999)),
            organisation=organisation,
            student=student,
            amount=cls.fake.pyint(0, 99999),
            drive_hours=cls.fake.pyint(0, 999),
            due_date=cls.fake.date_time(tzinfo=tz.gettz(TIME_ZONE)),
            _unvalidated_fields=['payment_intent_id']
        )
