from .utils.cases import ModelTestCase


class UserModelTestCase(ModelTestCase):
    users_count = 10

    def setUp(self) -> None:
        super().setUp()
        self.user, _ = self.create_user()

    def assertUserFieldRaises(self, field_name: str, field_value) -> None:
        self.assertFieldRaises(self.user, field_name, field_value)

    def test_pesel_field(self) -> None:
        self.assertUserFieldRaises('pesel', 22133)
        self.assertUserFieldRaises('pesel', 'aaaaaaaaaaa')
        self.assertUserFieldRaises('pesel', '00000000000')
        # Invalid checksums
        self.assertUserFieldRaises('pesel', "57020956881")
        self.assertUserFieldRaises('pesel', "32123082242")
        self.assertUserFieldRaises('pesel', "24121112113")
        self.assertUserFieldRaises('pesel', "97100200114")

    def test_email_field(self) -> None:
        # Base format
        self.assertUserFieldRaises('email', 2222)
        self.assertUserFieldRaises('email', 'test')
        self.assertUserFieldRaises('email', 'test@com')
        # Spaces
        self.assertUserFieldRaises('email', 'test @test.com')
        self.assertUserFieldRaises('email', ' test@test.com')
        self.assertUserFieldRaises('email', 'test@test.com ')
        # Special characters
        self.assertUserFieldRaises('email', 'test@tes%$t.com')
        self.assertUserFieldRaises('email', 'test@tes@t.com')

    def test_phone_field(self) -> None:
        self.assertUserFieldRaises('phone', 'test')
        self.assertUserFieldRaises('phone', '2222')

    def test_user_id_to_uuid(self) -> None:
        self.assertEqual(self.user.id, self.user.uuid)


class ResetTokenModelTestCase(ModelTestCase):
    @classmethod
    def setUpTestData(cls) -> None:
        super().setUpTestData()
        cls.user, _ = cls.create_user()
