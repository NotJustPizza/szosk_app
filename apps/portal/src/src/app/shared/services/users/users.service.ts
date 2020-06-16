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
      { id: 1, name: 'Dolnośląskie' },
      { id: 2, name: 'Kujawsko-pomorskie' },
      { id: 3, name: 'Lubelskie' },
      { id: 4, name: 'Lubuskie' },
      { id: 5, name: 'Łódzkie' },
      { id: 6, name: 'Małopolskie' },
      { id: 7, name: 'Mazowieckie' },
      { id: 8, name: 'Opolskie' },
      { id: 9, name: 'Podkarpackie' },
      { id: 10, name: 'Podlaskie' },
      { id: 11, name: 'Pomorskie' },
      { id: 12, name: 'Śląskie' },
      { id: 13, name: 'Świętokrzyskie' },
      { id: 14, name: 'Warmińsko-mazurskie' },
      { id: 15, name: 'Wielkopolskie' },
      { id: 16, name: 'Zachodniopomorskie' },
    ];
  }

  public getUsersFromActiveOrganisation() {
    const token = this.authService.currentUser.value.token;
    const organisationId = this.authService.getCurrentOrganisation().uuid;
    const options = { headers: {'Authorization': 'Token ' + token} };
    return this.http
      .get<any>(`${this.backendUrl}/api/v1/users/?organisation=${organisationId}`, options);
  }

    public getUserProfilesFromActiveOrganisation(profileName: string) {
    const token = this.authService.currentUser.value.token;
    const organisationId = this.authService.getCurrentOrganisation().uuid;
    const options = { headers: {'Authorization': 'Token ' + token} };
    return this.http
      .get<any>(`${this.backendUrl}/api/v1/profiles/${profileName}/?organisation=${organisationId}`, options);
  }

}
