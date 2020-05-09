from django.db import models
from main.models import User


class StudentProfile(User):
    pkk = models.CharField(max_length=255, unique=True)

    class Meta:
        db_table = 'student_profile'
