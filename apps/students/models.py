from django.db import models
from main.models import BaseModel, User
from main.validators import PKKalidator


class StudentProfile(BaseModel):
    user = models.OneToOneField(
        User,
        on_delete=models.CASCADE,
        primary_key=True,
        related_name='student'
    )
    pkk = models.CharField(max_length=20, unique=True, validators=[PKKalidator()])

    @property
    def id(self):
        return self.user.id

    @property
    def uuid(self):
        return self.user.id

    class Meta:
        db_table = 'students_student_profile'
