from django.db import models
from django.contrib.auth.models import Permission
from main.models import BaseModel


class EmployeePermission(BaseModel):
    organisation = models.ForeignKey('organisations.Organisation', models.CASCADE)
    employee = models.ForeignKey('employees.EmployeeProfile', models.CASCADE)
    permission = models.OneToOneField(Permission, models.CASCADE)

    class Meta:
        db_table = 'permissions_employee_permission'
        unique_together = [('organisation', 'employee', 'permission')]
