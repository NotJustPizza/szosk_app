import {Component, EventEmitter, OnInit, Output} from '@angular/core';
import {StripeSource, StripeToken} from 'stripe-angular';
import {NgbActiveModal} from '@ng-bootstrap/ng-bootstrap';
import {Billing} from '../../models/billings/billing';
import {StripePaymentResult} from "../../models/payments/stripe-payment-result";
import {PaymentsService} from "../../services/payments/payments.service";

@Component({
  selector: 'app-stripe-payment',
  templateUrl: './stripe-payment.component.html',
  styleUrls: ['./stripe-payment.component.css'],
})

export class StripePaymentComponent implements OnInit {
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
    const stripePaymentResult = new StripePaymentResult(token.id, token.card.id, token.card.object, this.billing.id);
    this.paymentsService.createPaymentStripe(stripePaymentResult);
    this.result.emit(true);
    this.activeModal.close();
  }

  setStripeSource(source: StripeSource) {
    console.log('Stripe source', source);
  }

  onStripeError(error: Error) {
    console.error('Stripe error', error);
  }

}
