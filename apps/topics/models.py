from django.db import models
from main.models import BaseModel
from apps.students.models import StudentProfile
from apps.categories.models import Category
from apps.lectures.models import GroupLecture, StudentLecture


class Topic(BaseModel):
    name = models.CharField(max_length=255, unique=True)
    categories = models.ManyToManyField(Category, through='CategoryTopics')
    group_lectures = models.ManyToManyField(GroupLecture, through='GroupLectureTopics')
    student_lectures = models.ManyToManyField(StudentLecture, through='StudentLectureTopics')
    students = models.ManyToManyField(StudentProfile, through='StudentTopics')
    is_active = models.BooleanField(default=True)


class CategoryTopics(BaseModel):
    category = models.ForeignKey(Category, models.CASCADE)
    topic = models.ForeignKey(Topic, models.CASCADE)

    class Meta:
        db_table = "category_topics"


class GroupLectureTopics(BaseModel):
    lecture = models.ForeignKey(GroupLecture, models.CASCADE)
    topic = models.ForeignKey(Topic, models.PROTECT)

    class Meta:
        db_table = "group_lecture_topics"


class StudentLectureTopics(BaseModel):
    lecture = models.ForeignKey(StudentLecture, models.CASCADE)
    topic = models.ForeignKey(Topic, models.PROTECT)

    class Meta:
        db_table = "student_lecture_topics"


class StudentTopics(BaseModel):
    student = models.ForeignKey(StudentProfile, models.CASCADE)
    topic = models.ForeignKey(Topic, models.PROTECT)

    class Meta:
        db_table = "student_topics"
