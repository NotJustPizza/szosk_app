from random import randint
from main.models import User
from main.tests.utils.cases import ViewTestCase
from apps.organisations.models import Organisation
from apps.students.models import StudentProfile
from apps.employees.models import EmployeeProfile
from apps.instructors.models import InstructorProfile


class RegisterActionsViewsTestCase(ViewTestCase):
    def setUp(self):
        super().setUp()
        self.organisation = Organisation.objects.create(
            # TODO: Replace it by generator
            name='Some organisation',
            default_billing=randint(1, 9999)
        )

    def _test_register_profile_helper(self, endpoint, profile_cls, profile_fields: dict):
        name, surname = self.fake.name_tuple()

        fields = {
            'pesel': self.fake.pesel(),
            'name': name,
            'surname': surname,
            'email': self.fake.email(),
            'phone': self.fake.e164(),
            'password': self.fake.password()
        }

        fields.update(profile_fields)

        response, new_profile = self.post_request_with_object_asserts(
            endpoint,
            profile_cls,
            data=fields,
            skip_asserts=['password', 'organisation', 'organisation_uuid']
        )

        self.assertTrue(new_profile.password)
        self.assertFalse(new_profile.is_active)
        self.assertEqual(new_profile.created_by, None)

        return new_profile

    def test_register_owner_action(self):
        # TODO: Generator for names
        organisation_name = 'My Funny Organisation'
        default_billing = randint(1, 9999)

        owner = self._test_register_profile_helper(
            '/api/v1/actions/registers/owner',
            User,
            {
                'organisation': {
                    'name': organisation_name,
                    'default_billing': default_billing,
                }
            }
        )

        organisation = Organisation.objects.get(name=organisation_name)

        self.assertEqual(organisation.name, organisation_name)
        self.assertEqual(organisation.default_billing, default_billing)
        self.assertFalse(organisation.is_active)
        self.assertEqual(organisation.created_by, owner)
        self.assertIn(organisation, owner.user_organisation.all())
        self.assertIn(organisation, owner.user_organisation.filter(userorganisation__is_active=True))
        self.assertIn(organisation, owner.user_organisation.filter(userorganisation__is_owner=True))

    def test_register_student_action(self):
        student = self._test_register_profile_helper(
            '/api/v1/actions/registers/student',
            StudentProfile,
            {
                # TODO: Generator for pkk
                'pkk': 'fail <3',
                'organisation_uuid': self.organisation.uuid
            }
        )

        self.assertIn(self.organisation, student.user_organisation.all())
        self.assertIn(self.organisation, student.user_organisation.filter(userorganisation__is_active=False))

    def test_register_employee_action(self):
        employee = self._test_register_profile_helper(
            '/api/v1/actions/registers/employee',
            EmployeeProfile,
            {
                # TODO: Generator for positions
                'position': 'Funny Position',
                'organisation_uuid': self.organisation.uuid
            }
        )

        self.assertIn(self.organisation, employee.user_organisation.all())
        self.assertIn(self.organisation, employee.user_organisation.filter(userorganisation__is_active=False))

    def test_register_instructor_action(self):
        # TODO: Generator for pkk
        instructor = self._test_register_profile_helper(
            '/api/v1/actions/registers/instructor',
            InstructorProfile,
            {
                # TODO: Generator for irn
                'irn': '32323578954',
                # TODO: Generator for positions
                'position': 'Funny Position',
                'organisation_uuid': self.organisation.uuid
            }
        )

        self.assertIn(self.organisation, instructor.user_organisation.all())
        self.assertIn(self.organisation, instructor.user_organisation.filter(userorganisation__is_active=False))