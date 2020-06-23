import { Injectable } from '@angular/core';
import {HttpClient } from '@angular/common/http';
import {PlatformLocation} from '@angular/common';
import {AuthService} from '../../../auth/services/auth.service';
import {RequestsService} from "../requests/requests.service";
import {useAnimation} from "@angular/animations";
import {User} from "../../models/users/user-model";
import {StudentProfile} from "../../../main/components/students/models/studentProfile";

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

  public getUserByUserId(id: string) {
    const url = `${this.backendUrl}/api/v1/users/${id}/`;
    return this.requestsService.getRequestAuthenticated(url);
  }

  public getUserProfileByProfileId(profileId: string, profileName: string) {
    const url = `${this.backendUrl}/api/v1/profiles/${profileName}/${profileId}/`;
    return this.requestsService.getRequestAuthenticated(url);
  }

  public getUsersFromActiveOrganisation() {
    return this.getUsersFromActiveOrganisationWithFilters('');
  }

  public updateUser(updatedUser: User) {
    const url = `${this.backendUrl}/api/v1/users/${updatedUser.id}/`;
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

  public createUser(user: User) {
    const url = `${this.backendUrl}/api/v1/users/`;
    const body = {
      pesel: user.pesel,
      name: user.name,
      surname: user.surname,
      email: user.email,
      phone: user.phone
    };
    return this.requestsService.postRequestAuthenticated(url, body);
  }

  public createStudentProfile(user: User, profile: StudentProfile) {
    const url = `${this.backendUrl}/api/v1/profiles/students/`;
    const body = {
      pkk: profile.pkk,
      user: user.id
    };
    return this.requestsService.postRequestAuthenticated(url, body);
  }

  public updateStudentProfile(updatedProfile: StudentProfile) {
    const url = `${this.backendUrl}/api/v1/profiles/students/${updatedProfile.id}/`;
    const body = {
      pkk: updatedProfile.pkk
    };
    return this.requestsService.putRequestAuthenticated(url, body);
  }

  public activateUser(user: User) {
    const updatedUser = { ...user };
    updatedUser.isActive = true;
    return this.updateUser(updatedUser);
  }

  public deactivateUser(user: User) {
    const updatedUser = { ...user };
    updatedUser.isActive = false;
    return this.updateUser(updatedUser);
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

  public getUserOrganisationFromActiveOrganisationByUserId(userId: string) {
    return this.getUserOrganisationsFromActiveOrganisationWithFilters(`user=${userId}`);
  }

  public getUserOrganisationsFromActiveOrganisation() {
    return this.getUserOrganisationsFromActiveOrganisationWithFilters('');
  }
}
