from faker import Faker
from faker.providers.python import Provider as PythonProvider
from faker.providers.person.pl_PL import Provider as PersonProvider
from faker.providers.job.pl_PL import Provider as JobProvider
from faker.providers.company.pl_PL import Provider as CompanyProvider
from faker.providers.ssn.pl_PL import Provider as SsnProvider
from faker_e164.providers import E164Provider
from faker_vehicle import VehicleProvider
from .providers import (
    NameProvider,
    PasswordProvider,
    CategoryProvider,
    InstructorProvider,
    StudentProvider,
    WorkDayProvider
)

Faker.seed(777)

fake = Faker()
# Base providers
fake.add_provider(PythonProvider)
fake.add_provider(PersonProvider)
fake.add_provider(JobProvider)
fake.add_provider(CompanyProvider)
# Provider form plugins
fake.add_provider(E164Provider)
fake.add_provider(VehicleProvider)
# Custom provider
fake.add_provider(NameProvider)
fake.add_provider(PasswordProvider)
fake.add_provider(CategoryProvider)
fake.add_provider(SsnProvider)
fake.add_provider(InstructorProvider)
fake.add_provider(StudentProvider)
fake.add_provider(WorkDayProvider)
