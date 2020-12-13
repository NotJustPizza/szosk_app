import stripe
import hashlib
from django.core.validators import MinValueValidator
from django.db import models
from rules.contrib.models import RulesModel
from apps.organisations.models import Organisation
from apps.students.models import StudentProfile
from apps.employees.models import EmployeeProfile
from main.models import BaseModel
from main.settings import STRIPE_API_KEY, STRIPE_CURRENCY


class Billing(BaseModel):
    comment = models.CharField(max_length=255, blank=True, null=True)
    organisation = models.ForeignKey(Organisation, models.CASCADE)
    student = models.ForeignKey(StudentProfile, models.PROTECT)
    amount = models.PositiveIntegerField(validators=[MinValueValidator(1)])
    currency = models.CharField(max_length=3, default=STRIPE_CURRENCY, editable=False)
    drive_hours = models.PositiveSmallIntegerField()
    due_date = models.DateTimeField()
    payment_intent_id = models.CharField(max_length=255, unique=True)
    paid = models.BooleanField(default=False)

    # It could be done using signals, but this method is less troublesome, works well with serializers and tests
    def save(self, force_insert=False, force_update=False, using=None, update_fields=None, *args, **kwargs):
        if self._state.adding:
            stripe.api_key = STRIPE_API_KEY

            metadata = {'student': self.student.id, 'organisation': self.organisation.id}

            lecture_group_id = kwargs.get('lecture_group_id')

            if lecture_group_id:
                metadata['lecture_group_id'] = lecture_group_id

            payment_intent = stripe.PaymentIntent.create(
                amount=self.amount,
                currency=STRIPE_CURRENCY,
                receipt_email=self.student.user.email,
                idempotency_key=hashlib.sha512(self.uuid.bytes).hexdigest(),
                metadata=metadata
            )
            self.payment_intent_id = payment_intent.stripe_id

        super().save(force_insert, force_update, using, update_fields)

    class Meta:
        ordering = ['due_date']
