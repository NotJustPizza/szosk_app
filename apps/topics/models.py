from django.db import models
from main.models import BaseModel
from apps.students.models import StudentProfile
from apps.categories.models import Category
from apps.lectures.models import GroupLecture, PrivateLecture


class Topic(BaseModel):
    name = models.CharField(max_length=255, unique=True)
    categories = models.ManyToManyField(Category, through='CategoryTopic')
    group_lectures = models.ManyToManyField(GroupLecture, through='GroupLectureTopic')
    student_lectures = models.ManyToManyField(PrivateLecture, through='PrivateLectureTopic')
    students = models.ManyToManyField(StudentProfile, through='StudentTopic')
    is_active = models.BooleanField(default=True)


class CategoryTopic(BaseModel):
    category = models.ForeignKey(Category, models.CASCADE)
    topic = models.ForeignKey(Topic, models.CASCADE)

    class Meta:
        db_table = "topics_category_topic"


class GroupLectureTopic(BaseModel):
    lecture = models.ForeignKey(GroupLecture, models.CASCADE)
    topic = models.ForeignKey(Topic, models.PROTECT)

    class Meta:
        db_table = "topics_group_lecture_topic"


class PrivateLectureTopic(BaseModel):
    lecture = models.ForeignKey(PrivateLecture, models.CASCADE)
    topic = models.ForeignKey(Topic, models.PROTECT)

    class Meta:
        db_table = "topics_student_lecture_topic"


class StudentTopic(BaseModel):
    student = models.ForeignKey(StudentProfile, models.CASCADE)
    topic = models.ForeignKey(Topic, models.PROTECT)

    class Meta:
        db_table = "topics_student_topic"
