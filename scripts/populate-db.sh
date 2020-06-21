#!/bin/bash
cd ../
bash -c "python manage.py shell"

from main.tests.utils.cases import ViewSetTestCase
from localflavor.pl.pl_voivodeships import VOIVODESHIP_CHOICES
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
from main.models import User, ResetToken

v = ViewSetTestCase()

v.create_superuser()

u = User.objects.first()
u.set_password('aaaaaaaa')
u.save()

v.create_user()

v.create_user_organisation(user=u, is_owner=True)

v.create_reset_token(user=u)

v.create_student()

v.create_lecture_group()

v.create_student_lecture_group()

v.create_employee()

v.create_instructor()

v.create_category()

v.create_organisation_category()

v.create_instructor_category()

v.create_vehicle()

v.create_drive()

v._create_location()

v.create_user_location(user=u)

v.create_organisation_location()

print(u.pesel)
print('aaaaaaaa')
