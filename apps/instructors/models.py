from django.db import models
from main.models import BaseModel
from apps.employees.models import EmployeeProfile


class InstructorProfile(BaseModel):
    employee = models.OneToOneField(
        EmployeeProfile,
        on_delete=models.CASCADE,
        unique=True
    )
    # TODO: Check if IRN should be 20 characters long
    irn = models.CharField(max_length=20, unique=True)

    class Meta:
        db_table = 'instructor_profile'
