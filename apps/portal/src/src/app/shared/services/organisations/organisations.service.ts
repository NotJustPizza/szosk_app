import { Injectable } from '@angular/core';
import {HttpClient } from '@angular/common/http';
import {PlatformLocation} from '@angular/common';
import {AuthService} from '../../../auth/services/auth.service';
import {RequestsService} from '../requests/requests.service';
import {map} from "rxjs/operators";
import {Organisation} from "../../models/organisations/organisation";
import {CalendarService} from "../calendar-service";

@Injectable({
  providedIn: 'root',
})
export class OrganisationsService {
  private backendUrl: string;

  constructor(
    private http: HttpClient,
    private requestsService: RequestsService,
    private authService: AuthService,
    private calendarService: CalendarService,
    private location: PlatformLocation) {
     this.backendUrl = (this.location as any).location.origin;
  }

  public getActiveOrganisationDetails() {
    const organisationId = this.authService.getCurrentOrganisation().uuid;
    const url = `${this.backendUrl}/api/v1/organisations/${organisationId}/`;
    return this.requestsService.getRequest(url).pipe(
      map((organisationResponse) => {
        return this.getOrganisationFromResponse(organisationResponse);
      })
    );
  }

  public getOrganisationFromResponse(organisationResponse) {
    return new Organisation(
      organisationResponse.uuid,
      organisationResponse.nip,
      organisationResponse.name,
      organisationResponse.email,
      organisationResponse.phone,
      organisationResponse.default_billing,
      organisationResponse.is_active,
      organisationResponse.categories,
      this.calendarService.workingHoursFromAPIFormat(organisationResponse.work_days),
      organisationResponse.users_count
    );
  }
}
