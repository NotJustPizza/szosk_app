import { Injectable } from '@angular/core';
import {HttpClient } from '@angular/common/http';
import {PlatformLocation} from '@angular/common';
import {AuthService} from '../../../auth/services/auth.service';
import {RequestsService} from '../requests/requests.service';
import {map} from 'rxjs/operators';
import {UsersService} from '../users/users.service';
import {Vehicle} from '../../models/vehicles/vehicle';

@Injectable({
  providedIn: 'root',
})
export class VehiclesService {
  private backendUrl: string;

  constructor(
    private http: HttpClient,
    private requestsService: RequestsService,
    private authService: AuthService,
    private usersService: UsersService,
    private location: PlatformLocation) {
     this.backendUrl = (this.location as any).location.origin;
  }

  public getVehiclesFromActiveOrganisationByCategoryId(categoryId: string): Vehicle[]{
    return this.getVehiclesFromActiveOrganisationWithFilters(`category=${categoryId}`);
  }

  public getVehiclesFromActiveOrganisationWithFilters(filters: string) {
    const organisationId = this.authService.getCurrentOrganisation().uuid;
    /*
    const url = `${this.backendUrl}/api/v1/vehicles/?organisation=${organisationId}`.concat('&', filters);
    return this.requestsService.getRequestAuthenticated(url).pipe(
      map((response) => {
        return this.getVehiclesFromResponse(response);
      })
    );
    */
    return this.getVehiclesFromResponse([
      { uuid: '0', name: 'Test', organisation: organisationId, category: '2', has_hook: false, is_active: true },
      { uuid: '1', name: 'XYZ', organisation: organisationId, category: '2', has_hook: false, is_active: true}
    ]);
  }


  public getVehiclesFromResponse(response) {
    const vehicles: Vehicle[] = [];
    for (const vehicle of response) {
      vehicles.push(this.getVehicleFromResponse(vehicle));
    }
    return vehicles;
  }

  public getVehicleFromResponse(response) {
    return new Vehicle(
      response.uuid,
      response.name,
      response.organisation,
      response.category,
      response.has_hook,
      response.is_active
    );
  }
}
