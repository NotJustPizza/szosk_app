from random import randint
from main.models import User
from main.tests.utils.cases import ViewTestCase
from apps.organisations.models import Organisation
from apps.students.models import StudentProfile


class RegisterActionsViewsTestCase(ViewTestCase):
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
            skip_asserts=['password', 'organisation']
        )

        self.assertTrue(new_profile.password)
        self.assertFalse(new_profile.is_active)
        self.assertEqual(new_profile.created_by, None)

        return new_profile

    def test_register_owner_action(self):
        # TODO: Generator for names
        organisation_name = 'My Funny Organisation'
        default_billing = randint(1, 9999)

        user = self._test_register_profile_helper(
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
        self.assertEqual(organisation.created_by, user)
        self.assertIn(organisation, user.user_organisation.all())
        self.assertIn(organisation, user.user_organisation.filter(userorganisation__is_active=True))
        self.assertIn(organisation, user.user_organisation.filter(userorganisation__is_owner=True))

    def test_register_student_action(self):
        # TODO: Generator for pkk
        self._test_register_profile_helper('/api/v1/actions/registers/student', StudentProfile, {'pkk': 'fail <3'})
