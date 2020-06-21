# Run this script after migrations

import os

os.chdir("..")
os.environ.setdefault('DJANGO_SETTINGS_MODULE', 'main.settings')


from main.tests.utils.cases import ViewSetTestCase
from main.models import User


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
