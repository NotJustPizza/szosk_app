from django.db import models
from main.models import BaseModel
from main.validators import IRNValidator
from apps.employees.models import EmployeeProfile


class InstructorProfile(BaseModel):
    employee = models.OneToOneField(
        EmployeeProfile,
        on_delete=models.CASCADE,
        primary_key=True,
        related_name='instructor'
    )
    irn = models.CharField(max_length=7, unique=True, validators=[IRNValidator()])

    @property
    def id(self):
        return self.employee_id

    @property
    def uuid(self):
        return self.employee_id

    class Meta:
        db_table = 'instructors_instructor_profile'
