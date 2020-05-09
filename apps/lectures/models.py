from django.db import models
from main.models import BaseModel, User
from apps.organisations.models import Organisation
from apps.instructors.models import InstructorProfile
from apps.students.models import StudentProfile
from apps.vehicles.models import Vehicle
from apps.categories.models import Category


class Lecture(BaseModel):
    name = models.CharField(max_length=255, unique=True)
    organisation = models.ForeignKey(Organisation, models.CASCADE)
    category = models.ForeignKey(Category, models.PROTECT)
    start_date = models.DateTimeField()
    end_date = models.DateTimeField()


class PrivateLecture(BaseModel):
    name = models.CharField(max_length=255, unique=True)
    organisation = models.ForeignKey(Organisation, models.CASCADE)
    category = models.ForeignKey(Category, models.PROTECT)
    start_date = models.DateTimeField()
    end_date = models.DateTimeField()

