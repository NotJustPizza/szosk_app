import { Injectable } from '@angular/core';
// @ts-ignore
import {UsersService} from '../../../../shared/services/users/users.service';
import {User} from '../../../../shared/models/users/user-model';
import {StudentProfile} from '../models/studentProfile';

@Injectable({
  providedIn: 'root',
})
export class StudentsService {

  constructor(
    private usersService: UsersService) {
  }

  public getStudents() {
    return this.usersService.getUsersFromActiveOrganisationWithFilters('has_student_profile=true');
  }

  public getStudent(studentId: string) {
    return this.usersService.getUserByUserId(studentId);
  }

  public getStudentProfiles() {
    return this.usersService.getUserProfilesFromActiveOrganisation('students');
  }

  public getStudentProfile(profileId: string) {
    return this.usersService.getUserProfileByProfileId(profileId, 'students');
  }

  public getStudentUserOrganisations() {
    return this.usersService.getUserOrganisationsFromActiveOrganisation();
  }

  public getStudentUserOrganisation(studentId: string) {
    return this.usersService.getUserOrganisationFromActiveOrganisationByUserId(studentId);
  }

  public getUserLocations(studentId: string) {
    return this.usersService.getUserLocationsByUserId(studentId);
  }

  public activateStudent(user: User) {
    return this.usersService.activateUser(user);
  }

  public deactivateStudent(user: User) {
    return this.usersService.deactivateUser(user);
  }

  public updateUser(user: User) {
    return this.usersService.updateUser(user);
  }

  public updateStudentProfile(studentProfile: StudentProfile) {
    return this.usersService.updateStudentProfile(studentProfile);
  }

  public getUserFromResponse(response) {
    return this.usersService.getUserFromResponse(response);
  }

  public getUserOrganisationFromResponse(response) {
    return this.usersService.getUserOrganisationFromResponse(response);
  }

  public getStudentProfileFromResponse(response) {
    return this.usersService.getStudentProfileFromResponse(response);
  }

  public getUserPrimaryLocationFromResponse(response) {
    return this.usersService.getUserPrimaryLocationFromResponse(response);
  }

  public createUser(user: User) {
    return this.usersService.createUser(user);
  }

  public createStudentProfile(profile: StudentProfile) {
    return this.usersService.createStudentProfile(profile);
  }

  public createUserOrganisationForActiveOrganisation(userId: string) {
    return this.usersService.createUserOrganisationForActiveOrganisation(userId);
  }
}
