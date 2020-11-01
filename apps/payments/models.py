from django.db import models
from rest_framework.reverse import reverse
from field_permissions.models import FieldPermissionModelMixin
from getpaid.models import AbstractOrder, AbstractPayment
from rules.contrib.models import RulesModel
from apps.organisations.models import Organisation
from apps.students.models import StudentProfile
from apps.employees.models import EmployeeProfile
from main.models import BaseModel
from main.settings import GETPAID_CURRENCY


class Billing(AbstractOrder, BaseModel):
    name = models.CharField(max_length=255)
    organisation = models.ForeignKey(Organisation, models.CASCADE)
    student = models.ForeignKey(StudentProfile, models.PROTECT)
    amount = models.PositiveSmallIntegerField()
    currency = models.CharField(max_length=3, default=GETPAID_CURRENCY)
    drive_hours = models.PositiveSmallIntegerField()
    due_date = models.DateTimeField()

    def get_absolute_url(self):
        return reverse('billing-detail', kwargs={"pk": self.pk})

    def get_total_amount(self):
        return self.amount

    def get_buyer_info(self):
        return {"email": self.student.user.email}

    def get_currency(self):
        return self.currency

    def get_description(self):
        return self.name

    class Meta:
        ordering = ['name']
        constraints = [
            models.UniqueConstraint(
                fields=['name', 'organisation', 'student'],
                name='billing_unique'
            )
        ]


# Logic ported from BaseModel
class Payment(AbstractPayment, FieldPermissionModelMixin, RulesModel):
    @property
    def uuid(self):
        return self.id

    def formatted_date(self, field):
        return getattr(self, field).isoformat()[:-6] + 'Z'

    class Meta:
        default_permissions = ('view', 'add', 'change', 'delete')
