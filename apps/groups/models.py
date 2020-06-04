from django.db import models
from main.models import BaseModel
from apps.organisations.models import Organisation
from apps.students.models import StudentProfile
from apps.categories.models import Category


class Group(BaseModel):
    name = models.CharField(max_length=255)
    organisation = models.ForeignKey(Organisation, models.CASCADE)
    category = models.ForeignKey(Category, models.PROTECT)
    students = models.ManyToManyField(StudentProfile, through='StudentGroup')
    is_active = models.BooleanField(default=True)

    class Meta:
        constraints = [
            models.UniqueConstraint(
                fields=['organisation', 'category', 'name'],
                name='group_unique'
            )
        ]


class StudentGroup(BaseModel):
    student = models.ForeignKey(StudentProfile, models.CASCADE)
    group = models.ForeignKey(Group, models.CASCADE)

    class Meta:
        db_table = "groups_student_group"
