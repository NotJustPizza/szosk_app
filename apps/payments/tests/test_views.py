from main.tests.utils.cases import ViewSetTestCase
from ..models import Billing, Payment
from getpaid.forms import PaymentMethodForm



class OrderViewSetTestCase(ViewSetTestCase):
    pass


class PaymentViewSetTestCase(ViewSetTestCase):
    def setUp(self):
        super().setUp()
        self.superuser, _ = self.create_superuser()
        self.billing = self.create_billing()

    def test_create_payment(self):
        self.post_request_with_object_asserts(
            f'/api/v1/billing/{self.billing.uuid}/payment/',
            Payment,
            data={
                'amount_required': self.fake.pyint(0, 9999),
                'backend': 'getpaid_payu'
            },
            auth_user=self.superuser
        )
