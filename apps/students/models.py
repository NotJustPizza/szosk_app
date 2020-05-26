from django.db import models
from main.models import BaseModel, User


class StudentProfile(BaseModel):
    user = models.OneToOneField(
        User,
        on_delete=models.CASCADE,
        unique=True
    )
    pkk = models.CharField(max_length=20, unique=True)

    class Meta:
        db_table = 'student_profile'
