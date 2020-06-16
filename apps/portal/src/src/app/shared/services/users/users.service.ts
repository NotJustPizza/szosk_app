import { Injectable } from '@angular/core';
import {HttpClient } from '@angular/common/http';
import {PlatformLocation} from '@angular/common';
import {AuthService} from '../../../auth/services/auth.service';

@Injectable({
  providedIn: 'root',
})
export class UsersService {
  private backendUrl: string;

  constructor(
    private http: HttpClient,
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

  public getUsersFromActiveOrganisationWithFilters(filters) {
    const token = this.authService.currentUser.value.token;
    const organisationId = this.authService.getCurrentOrganisation().uuid;
    const options = { headers: {'Authorization': 'Token ' + token} };
    const url = `${this.backendUrl}/api/v1/users/?organisation=${organisationId}`.concat('&', filters);
    return this.http
      .get<any>(url, options);
  }

  public getUsersFromActiveOrganisation() {
    return this.getUsersFromActiveOrganisationWithFilters([]);
  }

  public getUserProfilesFromActiveOrganisationWithFilters(profileName: string, filters) {
    const token = this.authService.currentUser.value.token;
    const organisationId = this.authService.getCurrentOrganisation().uuid;
    const options = { headers: {'Authorization': 'Token ' + token} };
    const url = `${this.backendUrl}/api/v1/profiles/${profileName}/?organisation=${organisationId}`.concat('&', filters);
    return this.http
      .get<any>(url, options);
  }

  public getUserProfilesFromActiveOrganisation(profileName: string) {
    return this.getUserProfilesFromActiveOrganisationWithFilters(profileName, []);
  }
}
