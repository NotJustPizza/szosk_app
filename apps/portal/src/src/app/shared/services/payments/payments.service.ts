import { Injectable } from '@angular/core';
import {HttpClient } from '@angular/common/http';
import {PlatformLocation} from '@angular/common';
import {AuthService} from '../../../auth/services/auth.service';
import {RequestsService} from '../requests/requests.service';
import {map} from 'rxjs/operators';
import {UsersService} from '../users/users.service';
import {Payment} from '../../models/payments/payment';
import {PaymentType} from '../../models/payments/payment-type';
import {StripePayment} from "../../models/payments/stripe-payment";

@Injectable({
  providedIn: 'root',
})
export class PaymentsService {
  private backendUrl: string;

  constructor(
    private http: HttpClient,
    private requestsService: RequestsService,
    private authService: AuthService,
    private usersService: UsersService,
    private location: PlatformLocation) {
     this.backendUrl = (this.location as any).location.origin;
  }

  public getPaymentTypes() {
    const url = `${this.backendUrl}/api/v1/payment-type/`;
    return this.requestsService.getRequestAuthenticated(url).pipe(
      map((paymentTypesResponse) => {
        return this.getPaymentTypesFromResponse(paymentTypesResponse);
      })
    );
  }

  public getPaymentsFromActiveOrganisation() {
    const organisationId = this.authService.getCurrentOrganisation().uuid;
    const url = `${this.backendUrl}/api/v1/payment/?organisation=${organisationId}`;
    return this.requestsService.getRequestAuthenticated(url).pipe(
      map((paymentsResponse) => {
        return this.getPaymentsFromResponse(paymentsResponse);
      })
    );
  }

  public getActiveUserPaymentsFromActiveOrganisation() {
    const organisationId = this.authService.getCurrentOrganisation().uuid;
    const userId = this.usersService.getActiveUser().value.id;
    const url = `${this.backendUrl}/api/v1/payment/?student=${userId}&organisation=${organisationId}`;
    return this.requestsService.getRequestAuthenticated(url).pipe(
      map((paymentsResponse) => {
        return this.getPaymentsFromResponse(paymentsResponse);
      })
    );
  }

  public getPaymentById(paymentId: string) {
    const url = `${this.backendUrl}/api/v1/payment/${paymentId}/`;
    return this.requestsService.getRequestAuthenticated(url).pipe(
      map((paymentResponse) => {
        return this.getPaymentFromResponse(paymentResponse);
      })
    );
  }

  public getPaymentTypeById(paymentTypeId: string) {
    const url = `${this.backendUrl}/api/v1/payment-type/${paymentTypeId}/`;
    return this.requestsService.getRequestAuthenticated(url).pipe(
      map((paymentTypeResponse) => {
        return this.getPaymentTypeFromResponse(paymentTypeResponse);
      })
    );
  }

  public getStripePaymentsFromActiveOrganisationWithFilters(filters: string = '') {
    const organisationId = this.authService.getCurrentOrganisation().uuid;
    const url = `${this.backendUrl}/api/v1/stripe-payments/?organisation=${organisationId}`.concat('&', filters);
    return this.requestsService.getRequestAuthenticated(url).pipe(
      map((payments) => {
        return this.getStripePaymentsFromResponse(payments);
      })
    );
  }

  public getActiveUserStripePaymentsFromActiveOrganisation() {
    const userId = this.usersService.getActiveUser().value.id;
    return this.getStripePaymentsFromActiveOrganisationWithFilters(`student=${userId}`);
  }

  public createPaymentForActiveOrganisation(payment: Payment) {
    const organisationId = this.usersService.getActiveOrganisation();
    const url = `${this.backendUrl}/api/v1/payment/`;
    const body = {
      type: payment.typeId,
      organisation: organisationId,
      student: payment.studentId,
      date: payment.date,
      value: payment.value
    };
    return this.requestsService.postRequestAuthenticated(url, body);
  }

  public updatePayment(updatedPayment: Payment) {
    const url = `${this.backendUrl}/api/v1/payment/${updatedPayment.id}/`;
    const body = {
      type: updatedPayment.typeId,
      organisation: updatedPayment.organisationId,
      student: updatedPayment.studentId,
      date: updatedPayment.date,
      value: updatedPayment.value
    };
    return this.requestsService.putRequestAuthenticated(url, body);
  }

  public getPaymentTypesFromResponse(paymentTypesResponse) {
    const paymentTypes: PaymentType[] = [];
        for (const paymentType of paymentTypesResponse) {
          paymentTypes.push(this.getPaymentTypeFromResponse(paymentType));
        }
        return paymentTypes;
  }

  public getPaymentTypeFromResponse(response) {
    return new PaymentType(
      response.uuid,
      response.name
    );
  }

  public getPaymentsFromResponse(paymentsResponse) {
    const payments: Payment[] = [];
        for (const payment of paymentsResponse) {
          payments.push(this.getPaymentFromResponse(payment));
        }
        return payments;
  }

  public getPaymentFromResponse(response) {
    return new Payment(
      response.uuid,
      response.type,
      response.organisation,
      response.student,
      new Date(response.date),
      response.value
    );
  }

  public createPaymentStripe(intentId, paymentMethodId) {
    const url = `${this.backendUrl}/api/v1/stripe-pay/`;
    const body = {
      payment_intent_id: intentId,
      payment_method_id: paymentMethodId,
    };
    return this.requestsService.postRequestAuthenticated(url, body);
  }

  public getStripePaymentResponse(response) {
    return new StripePayment(
      response.id,
      response.paid,
      Number((response.amount / 100).toFixed(2)),
      response.currency.toUpperCase(),
      new Date(response.created * 1000),
      response.receipt_email,
      response.payment_method_details.type,
      response.payment_intent,
      response.metadata.student
    );
  }

  public getStripePaymentsFromResponse(response) {
    const payments: StripePayment[] = [];
      for (const payment of response) {
        payments.push(this.getStripePaymentResponse(payment));
      }
      return payments;
  }
}


