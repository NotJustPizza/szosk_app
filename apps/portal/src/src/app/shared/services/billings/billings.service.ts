import { Injectable } from '@angular/core';
import {HttpClient } from '@angular/common/http';
import {PlatformLocation} from '@angular/common';
import {AuthService} from '../../../auth/services/auth.service';
import {RequestsService} from '../requests/requests.service';
import {map} from "rxjs/operators";
import {User} from "../../models/users/user-model";
import {Billing} from "../../models/billings/billing";
import {UsersService} from "../users/users.service";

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
    console.log(url);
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

  public getBillingFromResponse(response) {
    return new Billing(
      response.uuid,
      response.name,
      response.organisation,
      response.student,
      response.billing,
      response.drive_hours,
      new Date(response.due_date),
      // TO DO when API updated
      false
    );
  }
}
