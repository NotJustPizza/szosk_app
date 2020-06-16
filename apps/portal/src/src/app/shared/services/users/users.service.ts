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
