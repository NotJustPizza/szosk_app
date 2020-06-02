from django.db import models
from django.contrib.auth.models import Permission
from main.models import BaseModel, User
from apps.permissions.models import EmployeePermission


class EmployeeProfile(BaseModel):
    user = models.OneToOneField(
        User,
        on_delete=models.CASCADE,
        unique=True,
        related_name='employee'
    )
    position = models.CharField(max_length=255)
    # Per organisation permissions
    permissions = models.ManyToManyField(
        Permission,
        blank=True,
        through=EmployeePermission,
        through_fields=('employee', 'permission'),
        related_name='employee'
    )

    class Meta:
        db_table = 'employees_employee_profile'
