from random import randint
from main.models import User
from main.tests.utils.cases import ViewTestCase
from apps.organisations.models import Organisation


class RegisterActionsViewsTestCase(ViewTestCase):
    def setUp(self):
        super().setUp()
        self.organisation = Organisation.objects.create(
            # TODO: Replace it by generator
            name='Some organisation',
            default_billing=randint(1, 9999)
        )

    def _test_register_profile_helper(self, endpoint, profile_fields: dict):
        name, surname = self.fake.name_tuple()
        self.fake.password()

        fields = {
            'pesel': self.fake.pesel(),
            'name': name,
            'surname': surname,
            'email': self.fake.email(),
            'phone': self.fake.e164(),
            'password': self.fake.password()
        }

        fields.update(profile_fields)

        response, user = self.post_request_with_object_asserts(
            endpoint,
            User,
            data=fields,
            # We skip fields that don't belong to User model
            # and we skip password, cuz comparision of hashed value with raw will fail
            skip_asserts=list(profile_fields.keys()) + ['password']
        )

        self.assertTrue(user.password)
        self.assertFalse(user.is_active)
        self.assertEqual(user.created_by, None)

        return user

    def test_register_owner_action(self):
        # TODO: Generator for names
        organisation_name = 'My Funny Organisation'
        default_billing = randint(1, 9999)

        user = self._test_register_profile_helper(
            '/api/v1/actions/registers/owner',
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
        self.assertEqual(organisation.created_by, user)
        self.assertIn(organisation, user.user_organisation.all())
        self.assertIn(organisation, user.user_organisation.filter(userorganisation__is_active=True))
        self.assertIn(organisation, user.user_organisation.filter(userorganisation__is_owner=True))

    def test_register_student_action(self):
        # TODO: Generator for pkk
        pkk = '93458345732385423832'

        user = self._test_register_profile_helper(
            '/api/v1/actions/registers/student',
            {
                'pkk': pkk,
                'organisation_uuid': self.organisation.uuid
            }
        )

        self.assertIn(self.organisation, user.user_organisation.all())
        self.assertIn(self.organisation, user.user_organisation.filter(userorganisation__is_active=False))
        self.assertEqual(user.studentprofile.pkk, pkk)

    def test_register_employee_action(self):
        # TODO: Generator for positions
        position = 'Funny Position'

        user = self._test_register_profile_helper(
            '/api/v1/actions/registers/employee',
            {

                'position': position,
                'organisation_uuid': self.organisation.uuid
            }
        )

        self.assertIn(self.organisation, user.user_organisation.all())
        self.assertIn(self.organisation, user.user_organisation.filter(userorganisation__is_active=False))
        self.assertEqual(user.employeeprofile.position, position)

    def test_register_instructor_action(self):
        # TODO: Generator for positions
        position = 'Funny Position'
        # TODO: Generator for irn
        irn = '93458345732385423832'

        user = self._test_register_profile_helper(
            '/api/v1/actions/registers/instructor',
            {
                'irn': irn,
                'position': position,
                'organisation_uuid': self.organisation.uuid
            }
        )

        self.assertIn(self.organisation, user.user_organisation.all())
        self.assertIn(self.organisation, user.user_organisation.filter(userorganisation__is_active=False))
        self.assertEqual(user.employeeprofile.position, position)
        self.assertEqual(user.employeeprofile.instructorprofile.irn, irn)
