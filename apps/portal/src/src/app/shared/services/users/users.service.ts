import { Injectable } from '@angular/core';
import {HttpClient } from '@angular/common/http';
import {PlatformLocation} from '@angular/common';
import {AuthService} from '../../../auth/services/auth.service';
import {RequestsService} from '../requests/requests.service';
import {User} from '../../models/users/user-model';
import {StudentProfile} from '../../models/users/studentProfile';
import {UserOrganisation} from '../../models/users/user-organisation-model';
import {UserLocation} from '../../models/users/user-locations';
import {InstructorProfile} from '../../models/users/instructor-profile';
import {EmployeeProfile} from '../../models/users/employee-profile';
import {map} from 'rxjs/operators';
import {CalendarService} from '../calendar-service';
import {WorkingHours} from '../../models/users/working-hours';

@Injectable({
  providedIn: 'root',
})
export class UsersService {
  private backendUrl: string;

  constructor(
    private http: HttpClient,
    private requestsService: RequestsService,
    private calendarService: CalendarService,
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

  public getActiveOrganisation() {
    return this.authService.getCurrentOrganisation().uuid;
  }

  public getActiveUser() {
    return this.authService.currentUser;
  }

  public getUsersFromActiveOrganisationWithFilters(filters: string) {
    const organisationId = this.getActiveOrganisation();
    const url = `${this.backendUrl}/api/v1/users/?organisation=${organisationId}`.concat('&', filters);
    return this.requestsService.getRequestAuthenticated(url).pipe(
      map((usersResponse) => {
        const users: User[] = [];
        for (const user of usersResponse) {
          users.push(this.getUserFromResponse(user));
        }
        return users;
      })
    );
  }

  public getUserByUserId(id: string) {
    const url = `${this.backendUrl}/api/v1/users/${id}/`;
    return this.requestsService.getRequestAuthenticated(url).pipe(
      map((userResponse) => {
        return this.getUserFromResponse(userResponse);
      })
    );
  }

  public getUserProfileByProfileId(profileId: string, profileName: string) {
    const url = `${this.backendUrl}/api/v1/profiles/${profileName}/${profileId}/`;
    return this.requestsService.getRequestAuthenticated(url).pipe(
      map((profileResponse) => {
        if (profileName === 'students') {
          return this.getStudentProfileFromResponse(profileResponse);
        }
        if (profileName === 'employees') {
          return this.getEmployeeProfileFromResponse(profileResponse);
        }
        if (profileName === 'instructors') {
          return this.getInstructorProfileFromResponse(profileResponse);
        }
        return null;
      })
    );
  }

  public getUserProfileFromActiveOrganisationByProfileId(profileId: string, profileName: string) {
    const organisationId = this.getActiveOrganisation();
    const url = `${this.backendUrl}/api/v1/profiles/${profileName}/${profileId}?organisation=${organisationId}`;
    return this.requestsService.getRequestAuthenticated(url).pipe(
      map((profileResponse) => {
        if (profileName === 'students') {
          return this.getStudentProfileFromResponse(profileResponse);
        }
        if (profileName === 'employees') {
          return this.getEmployeeProfileFromResponse(profileResponse);
        }
        if (profileName === 'instructors') {
          return this.getInstructorProfileFromResponse(profileResponse);
        }
        return null;
      })
    );
  }

  public getUsersFromActiveOrganisation() {
    return this.getUsersFromActiveOrganisationWithFilters('');
  }

  public getUserPrimaryLocationByUserId(userId: string) {
    const url = `${this.backendUrl}/api/v1/users/${userId}/locations/`;
    return this.requestsService.getRequestAuthenticated(url).pipe(
      map((locationsResponse) => {
        return this.getUserPrimaryLocationFromResponse(locationsResponse);
      })
    );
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
      phone: user.phone,
      is_active: true
    };
    return this.requestsService.postRequestAuthenticated(url, body);
  }

  public createStudentProfile(profile: StudentProfile) {
    const url = `${this.backendUrl}/api/v1/profiles/students/`;
    const body = {
      pkk: profile.pkk,
      user: profile.userId
    };
    return this.requestsService.postRequestAuthenticated(url, body);
  }

  public createInstructorProfile(profile: InstructorProfile) {
    const url = `${this.backendUrl}/api/v1/profiles/instructors/`;
    const body = {
      employee: profile.userId,
      irn: profile.irn,
      categories: profile.categories
    };
    return this.requestsService.postRequestAuthenticated(url, body);
  }

  public createEmployeeProfile(profile: EmployeeProfile) {
    const url = `${this.backendUrl}/api/v1/profiles/employees/`;
    const body = {
      user: profile.userId,
      position: profile.position
    };
    return this.requestsService.postRequestAuthenticated(url, body);
  }

  public createUserOrganisationForActiveOrganisation(userId: string, workingHours: WorkingHours[]) {
    const organisationId = this.getActiveOrganisation();
    const url = `${this.backendUrl}/api/v1/user-organisations/`;
    const body = {
      organisation: organisationId,
      user: userId,
      work_days: this.calendarService.workingHoursToAPIFormat(workingHours)
    };
    return this.requestsService.postRequestAuthenticated(url, body);
  }

  public createUserLocation(userLocation: UserLocation) {
    const url = `${this.backendUrl}/api/v1/users/${userLocation.userId}/locations/`;
    const body = {
      address1: userLocation.address1,
      address2: userLocation.address2,
      zip_code: userLocation.zipCode,
      voivodeship: userLocation.voivodeship,
      city: userLocation.city
    };
    return this.requestsService.postRequestAuthenticated(url, body);
  }

  public updateStudentProfile(updatedProfile: StudentProfile) {
    const url = `${this.backendUrl}/api/v1/profiles/students/${updatedProfile.userId}/`;
    const body = {
      user: updatedProfile.userId,
      pkk: updatedProfile.pkk
    };
    return this.requestsService.putRequestAuthenticated(url, body);
  }

  public updateInstructorProfile(updatedProfile: InstructorProfile) {
    const url = `${this.backendUrl}/api/v1/profiles/instructors/${updatedProfile.userId}/`;
    const body = {
      employee: updatedProfile.userId,
      irn: updatedProfile.irn,
      categories: updatedProfile.categories
    };
    return this.requestsService.putRequestAuthenticated(url, body);
  }

  public updateEmployeeProfile(updatedProfile: EmployeeProfile) {
    const url = `${this.backendUrl}/api/v1/profiles/employees/${updatedProfile.userId}/`;
    const body = {
      user: updatedProfile.userId,
      position: updatedProfile.position
    };
    return this.requestsService.putRequestAuthenticated(url, body);
  }

  public updateUserLocation(userLocation: UserLocation) {
    const url = `${this.backendUrl}/api/v1/users/${userLocation.userId}/locations/${userLocation.id}/`;
    const body = {
      address1: userLocation.address1,
      address2: userLocation.address2,
      zip_code: userLocation.zipCode,
      voivodeship: userLocation.voivodeship,
      city: userLocation.city
    };
    return this.requestsService.putRequestAuthenticated(url, body);
  }

  public updateUserOrganisation(updatedUserOrganisation: UserOrganisation) {
    const url = `${this.backendUrl}/api/v1/user-organisations/${updatedUserOrganisation.id}/`;
    const body = {
      organisation: updatedUserOrganisation.organisationId,
      user: updatedUserOrganisation.userId,
      work_days: this.calendarService.workingHoursToAPIFormat(updatedUserOrganisation.workingHours)
    };
    return this.requestsService.putRequestAuthenticated(url, body);
  }

  public activateUser(user: User) {
    const updatedUser = { ...user
    };
    updatedUser.isActive = true;
    return this.updateUser(updatedUser);
  }

  public deactivateUser(user: User) {
    const updatedUser = { ...user
    };
    updatedUser.isActive = false;
    return this.updateUser(updatedUser);
  }

  public getUserProfilesFromActiveOrganisationWithFilters(profileName: string, filters: string) {
    const organisationId = this.getActiveOrganisation();
    const url = `${this.backendUrl}/api/v1/profiles/${profileName}/?organisation=${organisationId}`.concat('&', filters);
    let getProfile = null;
    return this.requestsService.getRequestAuthenticated(url).pipe(
      map((profilesResponse) => {
        if (profileName === 'students') {
          getProfile = this.getStudentProfileFromResponse;
        }
        if (profileName === 'employees') {
          getProfile = this.getEmployeeProfileFromResponse;
        }
        if (profileName === 'instructors') {
          getProfile = this.getInstructorProfileFromResponse;
        }
        if (!getProfile) {
          return null;
        }
        const profiles = [];
        for (const profile of profilesResponse) {
          profiles.push(getProfile(profile));
        }
        return profiles;
      })
    );
  }

  public getUserProfilesFromActiveOrganisation(profileName: string) {
    return this.getUserProfilesFromActiveOrganisationWithFilters(profileName, '');
  }

  public getUserOrganisationsFromActiveOrganisationWithFilters(filters: string) {
    const organisationId = this.getActiveOrganisation();
    const url = `${this.backendUrl}/api/v1/user-organisations/?organisation=${organisationId}`.concat('&', filters);
    return this.requestsService.getRequestAuthenticated(url).pipe(
      map((userOrganisationsResponse) => {
        return this.getUserOrganisationsFromUserOrganisationsResponse(userOrganisationsResponse);
      })
    );
  }

  public getUserOrganisationFromActiveOrganisationByUserId(userId: string) {
    return this.getUserOrganisationsFromActiveOrganisationWithFilters(`user=${userId}`).pipe(
      map((userOrganisationsResponse) => {
        return userOrganisationsResponse[0];
      })
    );
  }

  public getUserOrganisationsFromActiveOrganisation() {
    return this.getUserOrganisationsFromActiveOrganisationWithFilters('');
  }

  public getUserFromResponse(response) {
    return new User(
      response.uuid,
      response.pesel,
      response.name,
      response.surname,
      response.email,
      response.phone,
      response.is_active,
      response.student_profile,
      response.employee_profile,
      response.instructor_profile
    );
  }

  public getUsersFromResponse(response) {
    const users: User[] = [];
    for (const user of response) {
      users.push(this.getUserFromResponse(user));
    }
    return users;
  }

  public getUserOrganisationFromResponse(response) {
    return new UserOrganisation(
      response.uuid,
      response.organisation,
      response.user,
      response.is_owner,
      response.is_instructor,
      response.is_employee,
      response.is_student,
      response.is_active,
      response.drive_hours,
      response.drive_hours_limit,
      this.calendarService.workingHoursFromAPIFormat(response.work_days)
    );
  }

  public getUserOrganisationsFromUserOrganisationsResponse(response) {
    const userOrganisations: UserOrganisation[] = [];
    for (const userOrganisation of response) {
      userOrganisations.push(this.getUserOrganisationFromResponse(userOrganisation));
    }
    return userOrganisations;
  }

  public getUserOrganisationFromUserOrganisationsResponse(response) {
    for (const userOrganisation of response) {
      if (!userOrganisation.uuid) {
        continue;
      }
      return this.getUserOrganisationFromResponse(userOrganisation);
    }
  }

  public getStudentProfileFromResponse(response) {
    return new StudentProfile(
      response.user,
      response.pkk
    );
  }

  public getEmployeeProfileFromResponse(response) {
    return new EmployeeProfile(
      response.user,
      response.position
    );
  }

  public getInstructorProfileFromResponse(response) {
    return new InstructorProfile(
      response.employee,
      response.irn,
      response.categories
    );
  }

  public getUserPrimaryLocationFromResponse(response) {
    for (const location of response) {
      if (!location.uuid) {
        return null;
      }
      if (!location.is_primary) {
        continue;
      }
      return new UserLocation(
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
