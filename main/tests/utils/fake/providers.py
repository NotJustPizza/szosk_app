import random
import string
from datetime import date, timedelta
from faker.providers import BaseProvider
from faker.providers.person.pl_PL import Provider as PersonProvider
from faker.providers.date_time import Provider as DateTimeProvider


class PasswordProvider(BaseProvider):
    def password(self):
        return str().join(random.choices(string.ascii_uppercase + string.digits, k=random.randint(6, 12)))


class PeselProvider(BaseProvider):
    def pesel(self):
        min_age = 17
        max_age = 100

        today = date.today()
        min_year = today.year-min_age-1
        max_year = today.year-max_age-1
        year = random.randint(max_year, min_year)

        gender = random.choice(['M', 'F'])
        birth_date = date(year, 1, 1) + timedelta(days=random.randint(1, 364))
        month = birth_date.month

        if 2000 <= birth_date.year <= 2099:
            month += 20
        elif 2100 <= birth_date.year <= 2199:
            month += 40
        elif 2200 <= birth_date.year <= 2299:
            month += 60

        pesel = birth_date.strftime('%y{:02d}%d').format(month)
        pesel += str(random.randint(0, 999)).zfill(3)
        pesel += str(random.choice([1, 3, 5, 7, 9])) if gender == 'M' else str(random.choice([0, 2, 4, 6, 8]))
        pesel += str(self.__get_checksum(pesel))

        return pesel

    def __get_checksum(self, pesel):
        weights = [1, 3, 7, 9, 1, 3, 7, 9, 1, 3]
        checksum = 0

        for index, value in enumerate(pesel):
            checksum += weights[index] * int(value)
        checksum = (10 - (checksum % 10)) % 10

        return checksum


class CategoryProvider(BaseProvider):
    categories = [
        'A', 'A2', 'A1', 'AM', 'B', 'B2', 'B1', 'C', 'C1',
        'D', 'D1', 'T', 'BE', 'CE', 'DE', 'C1E', 'D1E',
    ]

    def category(self):
        return random.choice(self.categories)


class InstructorProvider(BaseProvider):
    def irn(self):
        city = str().join(random.choices(string.ascii_lowercase, k=random.randint(2, 3)))
        number = str(random.randint(0, 9999)).zfill(4)

        return city + number


class StudentProvider(BaseProvider):
    def pkk(self):
        return str(random.randint(0, 10**20-1)).zfill(20)


class NameProvider(PersonProvider):
    def name_tuple(self):
        return self.name().split(maxsplit=1)


class WorkDayProvider(DateTimeProvider):
    def work_days(self):
        i = random.randint(0, 6)
        work_days = []

        while i >= 0:
            work_days.append({
                'day': i, 'start_time': self.time(), 'end_time': self.time()
            })
            i -= 1

        return work_days
