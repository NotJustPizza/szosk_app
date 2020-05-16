from django.db import models
from main.models import User


class EmployeeProfile(User):
    position = models.CharField(max_length=255)

    class Meta:
        db_table = 'employee_profile'
