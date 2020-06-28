from django.db import models
from apps.organisations.models import Organisation
from apps.students.models import StudentProfile
from apps.employees.models import EmployeeProfile
from main.models import BaseModel


class Billing(BaseModel):
    name = models.CharField(max_length=255)
    organisation = models.ForeignKey(Organisation, models.CASCADE)
    student = models.ForeignKey(StudentProfile, models.PROTECT)
    billing = models.PositiveSmallIntegerField()
    drive_hours = models.PositiveSmallIntegerField()
    due_date = models.DateTimeField()

    class Meta:
        ordering = ['name']
        constraints = [
            models.UniqueConstraint(
                fields=['name', 'organisation', 'student'],
                name='billing_unique'
            )
        ]


class PaymentType(BaseModel):
    name = models.CharField(max_length=255, unique=True)
    is_active = models.BooleanField(default=True)

    class Meta:
        ordering = ['name']
        db_table = "payments_payment_type"


class Payment(BaseModel):
    type = models.ForeignKey(PaymentType, models.PROTECT)
    organisation = models.ForeignKey(Organisation, models.CASCADE)
    student = models.ForeignKey(StudentProfile, models.PROTECT)
    date = models.DateTimeField(auto_now_add=True)
    value = models.PositiveSmallIntegerField()

    class Meta:
        ordering = ['date']
