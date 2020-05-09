from django.db import models
from main.models import User


class InstructorProfile(User):
    irn = models.CharField(max_length=100, unique=True)

    class Meta:
        db_table = 'instructor_profile'
