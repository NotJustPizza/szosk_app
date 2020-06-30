import { Injectable } from '@angular/core';
import {UsersService} from '../../../../shared/services/users/users.service';

@Injectable({
  providedIn: 'root',
})
export class EmployeesService {

  constructor(
    private usersService: UsersService) {
  }

  public getEmployees() {
    return this.usersService.getUsersFromActiveOrganisationWithFilters('has_employee_profile=true');
  }

  public getEmployeeProfiles() {
    return this.usersService.getUserProfilesFromActiveOrganisation('employees');
  }

  public getEmployeeProfile(profileId: string) {
    return this.usersService.getUserProfileFromActiveOrganisationByProfileId(profileId, 'employees');
  }

  public getInstructorProfiles() {
    return this.usersService.getUserProfilesFromActiveOrganisation('instructors');
  }

  public getInstructorProfile(profileId: string) {
    return this.usersService.getUserProfileFromActiveOrganisationByProfileId(profileId, 'instructors');
  }

  public getInstructorCategories(instructorId: string) {
    return this.usersService.getInstructorCategoriesFromActiveOrganisation(instructorId);
  }
}
