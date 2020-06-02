from django.db import models
from main.models import BaseModel, User
from apps.organisations.models import Organisation
from apps.instructors.models import InstructorProfile
from apps.students.models import StudentProfile
from apps.vehicles.models import Vehicle
from apps.categories.models import Category


class Drive(BaseModel):
    organisation = models.ForeignKey(Organisation, models.CASCADE)
    instructor = models.ForeignKey(InstructorProfile, models.PROTECT)
    student = models.ForeignKey(StudentProfile, models.PROTECT)
    vehicle = models.ForeignKey(Vehicle, models.SET_NULL, null=True)
    category = models.ForeignKey(Category, models.PROTECT)
    start_date = models.DateTimeField()
    end_date = models.DateTimeField()
    is_approved = models.BooleanField(default=False)
    is_finalized = models.BooleanField(default=False)
