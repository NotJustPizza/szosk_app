from django.db import models
from main.models import BaseModel, User


class EmployeeProfile(BaseModel):
    user = models.OneToOneField(
        User,
        on_delete=models.CASCADE,
        unique=True
    )
    position = models.CharField(max_length=255)

    class Meta:
        db_table = 'employee_profile'
