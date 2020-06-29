from django.db import models
from django.contrib.auth.models import Permission
from main.models import BaseModel, User
from apps.permissions.models import EmployeePermission


class EmployeeProfile(BaseModel):
    user = models.OneToOneField(
        User,
        on_delete=models.CASCADE,
        primary_key=True,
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

    @property
    def id(self):
        return self.user_id

    @property
    def uuid(self):
        return self.user_id

    class Meta:
        db_table = 'employees_employee_profile'
