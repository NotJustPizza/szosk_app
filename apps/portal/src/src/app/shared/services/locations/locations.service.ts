import { Injectable } from '@angular/core';
import {HttpClient } from '@angular/common/http';
import {PlatformLocation} from '@angular/common';
import {AuthService} from '../../../auth/services/auth.service';
import {RequestsService} from '../requests/requests.service';
import {Location} from '../../models/users/location';
import {map} from 'rxjs/operators';
import {UsersService} from '../users/users.service';

@Injectable({
  providedIn: 'root',
})
export class LocationsService {
  private backendUrl: string;

  constructor(
    private http: HttpClient,
    private requestsService: RequestsService,
    private usersService: UsersService,
    private authService: AuthService,
    private location: PlatformLocation) {
    this.backendUrl = (this.location as any).location.origin;
  }

  public getLocationAsString(location: Location) {
    if (!location) {
      return '';
    }
    return `ul. ${location?.address1} ${location?.address2}, ${location?.zipCode} ${location?.city}`;
  }

  public getActiveOrganisationPrimaryLocation() {
    const organisationId = this.usersService.getActiveOrganisation();
    const url = `${this.backendUrl}/api/v1/organisations/${organisationId}/locations/`;
    return this.requestsService.getRequestAuthenticated(url).pipe(
      map((locationsResponse) => {
        return this.getPrimaryLocationFromResponse(locationsResponse);
      })
    );
  }

  public getPrimaryLocationFromResponse(response) {
    for (const location of response) {
      if (!location.uuid) {
        return null;
      }
      if (!location.is_primary) {
        continue;
      }
      return new Location(
        location.uuid,
        location.address1,
        location.address2,
        location.zip_code,
        location.voivodeship,
        location.city,
        location.country,
        location.is_primary,
        location.user,
        location.organisation
      );
    }
  }
}
