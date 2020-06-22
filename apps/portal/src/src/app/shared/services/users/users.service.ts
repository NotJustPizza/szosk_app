import { Injectable } from '@angular/core';
import {HttpClient } from '@angular/common/http';
import {PlatformLocation} from '@angular/common';
import {AuthService} from '../../../auth/services/auth.service';
import {RequestsService} from "../requests/requests.service";
import {useAnimation} from "@angular/animations";
import {User} from "../../models/users/user-model";

@Injectable({
  providedIn: 'root',
})
export class UsersService {
  private backendUrl: string;

  constructor(
    private http: HttpClient,
    private requestsService: RequestsService,
    private authService: AuthService,
    private location: PlatformLocation) {
     this.backendUrl = (this.location as any).location.origin;
  }

  public getVoivodeships() {
    return [
      { id: 'lower_silesia', name: 'Dolnośląskie' },
      { id: 'kuyavia-pomerania', name: 'Kujawsko-pomorskie' },
      { id: 'lublin', name: 'Lubelskie' },
      { id: 'lubusz', name: 'Lubuskie' },
      { id: 'lodz', name: 'Łódzkie' },
      { id: 'lesser_poland', name: 'Małopolskie' },
      { id: 'masovia', name: 'Mazowieckie' },
      { id: 'opole', name: 'Opolskie' },
      { id: 'subcarpatia', name: 'Podkarpackie' },
      { id: 'podlasie', name: 'Podlaskie' },
      { id: 'pomerania', name: 'Pomorskie' },
      { id: 'silesia', name: 'Śląskie' },
      { id: 'swietokrzyskie', name: 'Świętokrzyskie' },
      { id: 'warmia-masuria', name: 'Warmińsko-mazurskie' },
      { id: 'greater_poland', name: 'Wielkopolskie' },
      { id: 'west_pomerania', name: 'Zachodniopomorskie' },
    ];
  }

  public getUsersFromActiveOrganisationWithFilters(filters: string) {
    const organisationId = this.authService.getCurrentOrganisation().uuid;
    const url = `${this.backendUrl}/api/v1/users/?organisation=${organisationId}`.concat('&', filters);
    return this.requestsService.getRequestAuthenticated(url);
  }

  public getUsersFromActiveOrganisation() {
    return this.getUsersFromActiveOrganisationWithFilters('');
  }

  public updateUser(user: User, updatedUser: User) {
    const url = `${this.backendUrl}/api/v1/users/${user.id}/`;
    const body = {
      pesel: updatedUser.pesel,
      name: updatedUser.name,
      surname: updatedUser.surname,
      email: updatedUser.email,
      phone: updatedUser.phone,
      is_active: updatedUser.isActive
    };
    return this.requestsService.putRequestAuthenticated(url, body);
  }

  public activateUser(user: User) {
    const updatedUser = { ...user };
    updatedUser.isActive = true;
    return this.updateUser(user, updatedUser);
  }

  public deactivateUser(user: User) {
    const updatedUser = { ...user };
    updatedUser.isActive = false;
    return this.updateUser(user, updatedUser);
  }

  public getUserProfilesFromActiveOrganisationWithFilters(profileName: string, filters: string) {
    const organisationId = this.authService.getCurrentOrganisation().uuid;
    const url = `${this.backendUrl}/api/v1/profiles/${profileName}/?organisation=${organisationId}`.concat('&', filters);
    return this.requestsService.getRequestAuthenticated(url);
  }

  public getUserProfilesFromActiveOrganisation(profileName: string) {
    return this.getUserProfilesFromActiveOrganisationWithFilters(profileName, '');
  }

  public getUserOrganisationsFromActiveOrganisationWithFilters(filters: string) {
    const organisationId = this.authService.getCurrentOrganisation().uuid;
    const url = `${this.backendUrl}/api/v1/user-organisations/?organisation=${organisationId}`.concat('&', filters);
    return this.requestsService.getRequestAuthenticated(url);
  }

  public getUserOrganisationFromActiveOrganisationWithFilters(userId: string) {
    return this.getUserOrganisationsFromActiveOrganisationWithFilters(`user=${userId}`);
  }

  public getUserOrganisationsFromActiveOrganisation() {
    return this.getUserOrganisationsFromActiveOrganisationWithFilters('');
  }
}
