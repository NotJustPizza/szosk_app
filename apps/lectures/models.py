from django.db import models
from main.models import BaseModel, User
from apps.organisations.models import Organisation
from apps.instructors.models import InstructorProfile
from apps.students.models import StudentProfile
from apps.groups.models import Group
from apps.vehicles.models import Vehicle
from apps.categories.models import Category


class GroupLecture(BaseModel):
    name = models.CharField(max_length=255, unique=True)
    group = models.ForeignKey(Group, models.PROTECT)
    instructor = models.ForeignKey(InstructorProfile, models.PROTECT)
    attendants = models.ManyToManyField(StudentProfile, through='GroupLectureAttendance')
    start_date = models.DateTimeField()
    end_date = models.DateTimeField()
    is_finalized = models.BooleanField(default=False)

    class Meta:
        db_table = "lectures_group_lecture"


class GroupLectureAttendance(BaseModel):
    lecture = models.ForeignKey(GroupLecture, models.CASCADE)
    student = models.ForeignKey(StudentProfile, models.CASCADE)

    class Meta:
        db_table = "lectures_group_lecture_attendance"


class PrivateLecture(BaseModel):
    name = models.CharField(max_length=255, unique=True)
    organisation = models.ForeignKey(Organisation, models.CASCADE)
    category = models.ForeignKey(Category, models.PROTECT)
    start_date = models.DateTimeField()
    end_date = models.DateTimeField()
    is_finalized = models.BooleanField(default=False)

    class Meta:
        db_table = "lectures_private_lecture"
