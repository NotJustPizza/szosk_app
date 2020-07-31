# Run this script after migrations
import os

from django.core.wsgi import get_wsgi_application

os.environ.setdefault('DJANGO_SETTINGS_MODULE', 'main.settings')

application = get_wsgi_application()

import dateutil.parser
from main.tests.utils.cases import ViewSetTestCase
from main.models import User
from apps.groups.models import LectureGroup
from apps.categories.models import Category
from apps.organisations.models import Organisation
from apps.students.models import StudentProfile
from apps.payments.models import Billing, Payment, PaymentType

students = 4
instructors = 3
employees = 3
superusers = students + instructors + employees
organisations = 4
lecture_groups = 3
global_categories = 10
categories_per_organisation = 8
categories_per_instructor = 2

v = ViewSetTestCase()

for i in range(global_categories):
    v.create_category()

for i in range(organisations):
    organisation = v.create_organisation()
    v.create_organisation_location(organisation=organisation)
    categories = Category.objects.all()
    for o in range(categories_per_organisation):
        v.create_organisation_category(organisation=organisation, category=categories[o])
        v.create_vehicle(organisation=organisation, category=categories[o])

first_organisation = Organisation.objects.first()
first_organisation_categories = first_organisation.categories.all()
first_organisation_categories_index = 0

for i in range(superusers):
    user, _ = v.create_superuser()
    v.create_user_location(user=user)
    v.create_user_organisation(user=user, organisation=first_organisation, is_owner=False)

for i in range(lecture_groups):
    v.create_lecture_group(organisation=first_organisation,
                           category=first_organisation_categories[first_organisation_categories_index])
    first_organisation_categories_index += 1

users = User.objects.all()
user_index = 0

for i in range(students):
    student = v.create_student(user=users[user_index])
    for lecture_group in LectureGroup.objects.all():
        v.create_student_lecture_group(student=student, group=lecture_group)
    user_index += 1

for i in range(employees):
    v.create_employee(user=users[user_index])
    user_index += 1

for i in range(instructors):
    instructor = v.create_instructor(user=users[user_index])
    first_organisation_categories_random = first_organisation_categories.order_by('?')[0:categories_per_instructor]
    for o in range(categories_per_instructor):
        v.create_instructor_category(category=first_organisation_categories_random[o], instructor=instructor)
    user_index += 1

# Create OP with student, employee and instructor profiles
op_user, _ = v.create_superuser()
v.create_user_organisation(user=op_user, organisation=first_organisation, is_owner=False)
student = v.create_student(user=op_user)
for lecture_group in LectureGroup.objects.all():
    v.create_student_lecture_group(student=student, group=lecture_group)
instructor = v.create_instructor(user=op_user)
first_organisation_categories_random = first_organisation_categories.order_by('?')[0:categories_per_instructor]
for o in range(categories_per_instructor):
    v.create_instructor_category(category=first_organisation_categories_random[o], instructor=instructor)

# Create payment type, payments and billings
payment_type = PaymentType.objects.create(name='Karta', is_active=True)
for studentProfile in StudentProfile.objects.all():
    Billing.objects.create(name='Test', organisation=first_organisation, student=studentProfile, billing=100,
                           drive_hours=5, due_date=dateutil.parser.parse('2025-7-11 12:00:00+2'))
    Payment.objects.create(type=payment_type, organisation=first_organisation, student=studentProfile,
                           date=dateutil.parser.parse('2020-7-11 14:00:00+2'), value=20)

# Print created users
for user in User.objects.all():
    user.set_password('aaaaaaaa')
    user.save()
    print('pesel: ', user.pesel, ', hasło: aaaaaaaa', ' [OP]' if user.pesel == op_user.pesel else '')
