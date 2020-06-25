import { Injectable } from '@angular/core';
import {UsersService} from '../../../../shared/services/users/users.service';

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

  public getStudentProfiles() {
    return this.usersService.getUserProfilesFromActiveOrganisation('students');
  }

  public getStudentProfile(profileId: string) {
    return this.usersService.getUserProfileFromActiveOrganisationByProfileId(profileId, 'students');
  }

  public getStudentUserOrganisation(studentId: string) {
    return this.usersService.getUserOrganisationFromActiveOrganisationByUserId(studentId);
  }
}
