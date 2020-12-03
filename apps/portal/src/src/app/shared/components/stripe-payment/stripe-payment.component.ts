import {Component, EventEmitter, OnInit, Output} from '@angular/core';
import {StripeSource, StripeToken} from 'stripe-angular';
import {NgbActiveModal} from '@ng-bootstrap/ng-bootstrap';
import {Billing} from '../../models/billings/billing';
import {PaymentsService} from '../../services/payments/payments.service';

@Component({
  selector: 'app-stripe-payment',
  templateUrl: './stripe-payment.component.html',
  styleUrls: ['./stripe-payment.component.css'],
})
export class StripePaymentComponent implements OnInit {
  buttonsDisabled = false;
  invalidError;
  cardReady = false;
  billing: Billing;
  @Output() result: EventEmitter<any> = new EventEmitter();

  ngOnInit(): void {
  }

  constructor(private paymentsService: PaymentsService, public activeModal: NgbActiveModal) {
  }

  onStripeInvalid(error: Error) {
    console.log('Validation Error', error);
  }

  setStripeToken(token: StripeToken) {
    this.buttonsDisabled = true;
    this.paymentsService.createPaymentStripe(this.billing.intentId, token.id).subscribe(x => {
      this.result.emit(true);
      this.activeModal.close();
    }, error => {
      this.invalidError = { message: error.error };
      this.buttonsDisabled = false;
    });
  }

  setStripeSource(source: StripeSource) {
    console.log('Stripe source', source);
  }

  onStripeError(error: Error) {
      this.invalidError = { message: error.message };
  }
}
