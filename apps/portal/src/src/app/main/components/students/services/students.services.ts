import { Injectable } from '@angular/core';
import {UsersService} from '../../../../shared/services/users/users.service';
import {User} from '../../../../shared/models/users/user-model';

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

  public getStudentProfile(studentId: string) {
    return this.usersService.getUserProfilesFromActiveOrganisationWithFilters('students', `user=${studentId}`);
  }

  public getStudentOrganisations() {
    return this.usersService.getUserOrganisationsFromActiveOrganisation();
  }

  public activateStudent(user: User) {
    return this.usersService.activateUser(user);
  }

  public deactivateStudent(user: User) {
    return this.usersService.deactivateUser(user);
  }
}
