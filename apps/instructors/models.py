from django.db import models
from apps.employees.models import EmployeeProfile


class InstructorProfile(EmployeeProfile):
    irn = models.CharField(max_length=100, unique=True)

    class Meta:
        db_table = 'instructor_profile'
