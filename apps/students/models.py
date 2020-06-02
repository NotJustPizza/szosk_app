from django.db import models
from main.models import BaseModel, User
from main.validators import PKKalidator


class StudentProfile(BaseModel):
    user = models.OneToOneField(
        User,
        on_delete=models.CASCADE,
        unique=True,
        related_name='student'
    )
    pkk = models.CharField(max_length=20, unique=True, validators=[PKKalidator()])

    class Meta:
        db_table = 'student_profile'
