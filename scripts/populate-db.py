# Run this script after migrations
import os
from django.core.wsgi import get_wsgi_application

os.chdir("..")
os.environ.setdefault('DJANGO_SETTINGS_MODULE', 'main.settings')

application = get_wsgi_application()

from main.tests.utils.cases import ViewSetTestCase
from main.models import User
from apps.groups.models import LectureGroup
from apps.instructors.models import InstructorProfile
from apps.organisations.models import Organisation
from apps.students.models import StudentProfile

v = ViewSetTestCase()

v.create_superuser()

u = User.objects.first()

o = Organisation.objects.first()

v.create_instructor()

i = InstructorProfile.objects.first()

for x in range(3):
    v.create_category()
    v.create_organisation_category(organisation=o)
    v.create_instructor_category(instructor=i)

v.create_user()

v.create_user_organisation(user=u, is_owner=True)

v.create_reset_token(user=u)

v.create_student(user=u)

s = StudentProfile.objects.first()

g = LectureGroup.objects.first()

v.create_student_lecture_group(student=s, group=g)

v.create_employee(user=u)

v.create_vehicle()

v.create_drive()

v._create_location()

v.create_user_location(user=u)

v.create_organisation_location()

for user in User.objects.all():
    user.set_password('aaaaaaaa')
    user.save()
    print('pesel: ', user.pesel, ', hasło: aaaaaaaa, is_superuser: ', user.is_superuser)
