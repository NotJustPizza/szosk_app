from dateutil import tz
import stripe
from main.settings import TIME_ZONE
from main.tests.utils.cases import ViewSetTestCase
from ..models import Billing


class BillingViewSetTestCase(ViewSetTestCase):
    def setUp(self):
        super().setUp()
        self.superuser, _ = self.create_superuser()
        self.student = self.create_student()
        self.organisation = self.create_organisation()

    def test_create_billing(self):
        self.post_request_with_object_asserts(
            f'/api/v1/billing/',
            Billing,
            data={
                'organisation': self.organisation.id,
                'student': self.student.id,
                'amount': self.fake.pyint(0, 99999),
                'drive_hours': self.fake.pyint(0, 999),
                'due_date': self.fake.date_time(tzinfo=tz.gettz(TIME_ZONE)),
            },
            auth_user=self.superuser
        )

    def test_pay_billing(self):
        self.billing = self.create_billing()
        # This part is supposed to be handled by frontend
        payment_method = stripe.PaymentMethod.create(
            type='card',
            card={
                "number": "4242424242424242",
                "exp_month": 11,
                "exp_year": 2021,
                "cvc": "314",
            },
        )
        stripe.PaymentIntent.confirm(
            self.billing.payment_intent_id,
            payment_method=payment_method.stripe_id
        )


