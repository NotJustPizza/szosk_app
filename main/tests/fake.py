from faker.providers import BaseProvider
from faker.providers.person import Provider as PersonProvider
import random
import string
from main.utils import number_to_pesel


class PasswordProvider(BaseProvider):
    def password(self):
        return str().join(random.choices(string.ascii_uppercase + string.digits, k=random.randint(6, 12)))

class PeselProvider(BaseProvider):
    def pesel(self):
        return number_to_pesel(1)

class NameProvider(PersonProvider):
    def name_tuple(self):
        return self.name().split(maxsplit=1)
