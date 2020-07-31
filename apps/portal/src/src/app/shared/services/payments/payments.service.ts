import { Injectable } from '@angular/core';
import {HttpClient } from '@angular/common/http';
import {PlatformLocation} from '@angular/common';
import {AuthService} from '../../../auth/services/auth.service';
import {RequestsService} from '../requests/requests.service';
import {map} from "rxjs/operators";
import {UsersService} from "../users/users.service";
import {Payment} from "../../models/payments/payment";
import {PaymentType} from "../../models/payments/payment-type";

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
}
