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
    return this.usersService.getUserProfileByProfileId(profileId, 'employees');
  }

  public getEmployeeUserOrganisation(studentId: string) {
    return this.usersService.getUserOrganisationFromActiveOrganisationByUserId(studentId);
  }
}
