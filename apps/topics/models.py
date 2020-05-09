from django.db import models
from main.models import BaseModel
from apps.students.models import StudentProfile
from apps.categories.models import Category
from apps.lectures.models import Lecture


class Topic(BaseModel):
    name = models.CharField(max_length=255, unique=True)
    categories = models.ManyToManyField(Category, through='CategoryTopics')
    lectures = models.ManyToManyField(Lecture, through='LectureTopics')
    students = models.ManyToManyField(StudentProfile, through='StudentTopics')
    is_active = models.BooleanField(default=True)


class CategoryTopics(BaseModel):
    category = models.ForeignKey(Category, models.CASCADE)
    topic = models.ForeignKey(Topic, models.CASCADE)


class LectureTopics(BaseModel):
    lecture = models.ForeignKey(Lecture, models.CASCADE)
    topic = models.ForeignKey(Topic, models.PROTECT)


class StudentTopics(BaseModel):
    student = models.ForeignKey(StudentProfile, models.CASCADE)
    topic = models.ForeignKey(Topic, models.PROTECT)
