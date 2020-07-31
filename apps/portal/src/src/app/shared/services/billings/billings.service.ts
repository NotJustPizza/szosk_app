import { Injectable } from '@angular/core';
import {HttpClient } from '@angular/common/http';
import {PlatformLocation} from '@angular/common';
import {AuthService} from '../../../auth/services/auth.service';
import {RequestsService} from '../requests/requests.service';
import {map} from "rxjs/operators";
import {User} from "../../models/users/user-model";
import {Billing} from "../../models/billings/billing";
import {UsersService} from "../users/users.service";
import {Drive} from "../../models/drives/drive";

@Injectable({
  providedIn: 'root',
})
export class BillingsService {
  private backendUrl: string;

  constructor(
    private http: HttpClient,
    private requestsService: RequestsService,
    private authService: AuthService,
    private usersService: UsersService,
    private location: PlatformLocation) {
     this.backendUrl = (this.location as any).location.origin;
  }

  public getBillingsFromActiveOrganisation() {
    const organisationId = this.authService.getCurrentOrganisation().uuid;
    const url = `${this.backendUrl}/api/v1/billing/?organisation=${organisationId}`;
    return this.requestsService.getRequestAuthenticated(url).pipe(
      map((billingsResponse) => {
        const billings: Billing[] = [];
        for (const billing of billingsResponse) {
          billings.push(this.getBillingFromResponse(billing));
        }
        return billings;
      })
    );
  }

  public getActiveUserBillingsFromActiveOrganisation() {
    const organisationId = this.authService.getCurrentOrganisation().uuid;
    const userId = this.usersService.getActiveUser().value.id;
    const url = `${this.backendUrl}/api/v1/billing/?student=${userId}&organisation=${organisationId}`;
    return this.requestsService.getRequestAuthenticated(url).pipe(
      map((billingsResponse) => {
        const billings: Billing[] = [];
        for (const billing of billingsResponse) {
          billings.push(this.getBillingFromResponse(billing));
        }
        return billings;
      })
    );
  }

  public getBillingById(billingId: string) {
    const url = `${this.backendUrl}/api/v1/billing/${billingId}/`;
    return this.requestsService.getRequestAuthenticated(url).pipe(
      map((billingsResponse) => {
        return this.getBillingFromResponse(billingsResponse);
      })
    );
  }

  public createBillingForActiveOrganisation(billing: Billing) {
    const organisationId = this.usersService.getActiveOrganisation();
    const url = `${this.backendUrl}/api/v1/billing/`;
    const body = {
      name: billing.name,
      organisation: organisationId,
      student: billing.studentId,
      billing: billing.billing,
      drive_hours: billing.driveHours,
      due_date: billing.dueDate
    };
    return this.requestsService.postRequestAuthenticated(url, body);
  }

  public updateBilling(updatedBilling: Billing) {
    const url = `${this.backendUrl}/api/v1/billing/${updatedBilling.id}/`;
    const body = {
      name: updatedBilling.name,
      organisation: updatedBilling.organisationId,
      student: updatedBilling.studentId,
      billing: updatedBilling.billing,
      drive_hours: updatedBilling.driveHours,
      due_date: updatedBilling.dueDate
    };
    return this.requestsService.putRequestAuthenticated(url, body);
  }

  public getBillingFromResponse(response) {
    return new Billing(
      response.uuid,
      response.name,
      response.organisation,
      response.student,
      response.billing,
      response.drive_hours,
      new Date(response.due_date),
      // TODO when API updated
      false
    );
  }
}
