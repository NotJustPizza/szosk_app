from django.db import models
from main.models import BaseModel, User
from apps.organisations.models import Organisation
from apps.instructors.models import InstructorProfile
from apps.students.models import StudentProfile
from apps.groups.models import LectureGroup
from apps.vehicles.models import Vehicle
from apps.categories.models import Category


class Lecture(BaseModel):
    name = models.CharField(max_length=255, unique=True)
    group = models.ForeignKey(LectureGroup, models.PROTECT)
    instructor = models.ForeignKey(InstructorProfile, models.PROTECT)
    attendants = models.ManyToManyField(StudentProfile, through='LectureAttendance')
    start_date = models.DateTimeField()
    end_date = models.DateTimeField()
    is_finalized = models.BooleanField(default=False)


class LectureAttendance(BaseModel):
    lecture = models.ForeignKey(Lecture, models.CASCADE)
    student = models.ForeignKey(StudentProfile, models.CASCADE)

    class Meta:
        db_table = "lectures_lecture_attendance"


class LectureTopic(BaseModel):
    name = models.CharField(max_length=255, unique=True)
    category = models.ForeignKey(Category, models.PROTECT)
    is_active = models.BooleanField(default=True)


class PrivateLecture(BaseModel):
    name = models.CharField(max_length=255, unique=True)
    organisation = models.ForeignKey(Organisation, models.CASCADE)
    category = models.ForeignKey(Category, models.PROTECT)
    start_date = models.DateTimeField()
    end_date = models.DateTimeField()
    is_finalized = models.BooleanField(default=False)

    class Meta:
        db_table = "lectures_private_lecture"
