from .cases import ModelTestCase
from ..models import User


class UserModelTestCase(ModelTestCase):
    users_count = 10

    @classmethod
    def setUpTestData(cls) -> None:
        for i in range(cls.users_count):
            name, surname = cls.fake.name_tuple()
            password = cls.fake.password()

            user = User(
                pesel=cls.fake.pesel(),
                password=password,
                email=cls.fake.email(),
                phone=cls.fake.e164(),
                name=name,
                surname=surname
            )

            user.set_password(password)
            user.full_clean()
            user.save()

    @classmethod
    def get_random_user(cls) -> User:
        return User.objects.order_by("?").first()

    def assertUserFieldRaises(self, field_name: str, field_value) -> None:
        user = self.get_random_user()
        self.assertFieldRaises(user, field_name, field_value)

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
        user = self.get_random_user()
        self.assertEqual(user.id, user.uuid)


class ResetTokenModelTestCase(ModelTestCase):
    @classmethod
    def setUpTestData(cls) -> None:
        # Reuse test data from user
        UserModelTestCase.setUpTestData()
        super().setUpClass()
