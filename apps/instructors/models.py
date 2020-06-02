from django.db import models
from main.models import BaseModel
from main.validators import IRNValidator
from apps.employees.models import EmployeeProfile


class InstructorProfile(BaseModel):
    employee = models.OneToOneField(
        EmployeeProfile,
        on_delete=models.CASCADE,
        unique=True,
        related_name='instructor'
    )
    irn = models.CharField(max_length=7, unique=True, validators=[IRNValidator()])

    class Meta:
        db_table = 'instructor_profile'
