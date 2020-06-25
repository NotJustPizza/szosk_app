import { Component, OnInit } from '@angular/core';
import { TableDataService } from 'src/app/shared/services/table-data.service';
import {ExtendedTable} from '../../../shared/models/table/extended-table';
import {TableButton} from '../../../shared/models/table/table-button';
import { APP_ROUTES, STAFF_PERMISSIONS } from '../../routes-config/routes-config';
import {autoCloseOptions} from '../../../shared/models/alert/alert-options';
import {AlertService} from '../../../shared/services/alert.service';
import {Router} from '@angular/router';
import {UsersService} from '../../../shared/services/users/users.service';
import {EmployeesService} from './services/employees.service';
import {UserOrganisation} from '../../../shared/models/users/user-organisation-model';
import {EmployeeProfile} from '../../../shared/models/users/employee-profile';
import {Employee} from '../../../shared/models/users/employee';
import {InstructorProfile} from "../../../shared/models/users/instructor-profile";

@Component({
  selector: 'app-employees',
  templateUrl: './employees.component.html',
  styleUrls: ['./employees.component.scss']
})
export class EmployeesComponent implements OnInit {
  employeesTable: ExtendedTable;
  STAFF_PERMISSIONS = STAFF_PERMISSIONS;
  APP_ROUTES = APP_ROUTES;
  employees: Employee[] = [];

  constructor(private dataService: TableDataService, private employeeService: EmployeesService,
    private usersService: UsersService, private router: Router, private alertService: AlertService) {}

  ngOnInit() {
    this.initTableData();
  }

  initEmployeeProfiles() {
    const employeeProfiles: EmployeeProfile[] = [];
    this.employeeService.getEmployeeProfiles().subscribe((profiles) => {
      for (const profile of profiles) {
        const currentProfile = this.usersService.getEmployeeProfileFromResponse(profile);
        employeeProfiles.push(currentProfile);
      }
      this.initInstructorProfiles(employeeProfiles);
    });
  }

  initInstructorProfiles(employeeProfiles: EmployeeProfile[]) {
    const instructorProfiles: InstructorProfile[] = [];
    this.employeeService.getInstructorProfiles().subscribe((profiles) => {
      for (const profile of profiles) {
        const currentProfile = this.usersService.getInstructorProfileFromResponse(profile);
        instructorProfiles.push(currentProfile);
      }
      this.initUserOrganisations(employeeProfiles, instructorProfiles);
    });
  }

  initUserOrganisations(employeeProfiles: EmployeeProfile[], instructorProfiles: InstructorProfile[]) {
    const userOrganisations: UserOrganisation[] = [];
    this.usersService.getUserOrganisationsFromActiveOrganisation().subscribe((userOrganisationsResponse) => {
      for (const userOrganisation of userOrganisationsResponse) {
        const currentOrganisation = this.usersService.getUserOrganisationFromResponse(userOrganisation);
        userOrganisations.push(currentOrganisation);
      }
      this.initEmployees(employeeProfiles, instructorProfiles, userOrganisations);
    });
  }

  initEmployees(employeeProfiles: EmployeeProfile[], instructorProfiles: InstructorProfile[],
                userOrganisations: UserOrganisation[]) {
    this.employeeService.getEmployees().subscribe((employees) => {
      for (const employee of employees) {
        const currentProfile = employeeProfiles.find(profile => profile.userId === employee.uuid);
        const currentInstructorProfile = instructorProfiles.find(profile => profile.userId === employee.uuid);
        const currentOrganisation = userOrganisations.find(organisation => organisation.userId === employee.uuid);
        const currentUser = this.usersService.getUserFromResponse(employee);
        const currentEmployee = new Employee(
          currentUser,
          currentProfile,
          currentInstructorProfile,
          currentOrganisation,
          null
        );
        this.employees.push(currentEmployee);
      }
      this.initTable();
    });
  }

  initTableData() {
    this.initEmployeeProfiles();
  }

  initTable() {
    const headers: string[] = [
      'Pracownik',
      'Pesel',
      'Stanowisko',
      'Instruktor',
      'Email',
      'Telefon',
      'Aktywny',
      'Akcje',
    ];
    const filters: string[] = [
      'Pracownik',
      'Pesel',
      'Stanowisko',
      'Instruktor',
      'Email',
      'Telefon',
      'Aktywny',
    ];
    const rows: string[][] = [];
    const elementButtons: TableButton[][] = [];
    let rowIndex = 0;
    for (const employee of this.employees) {
      rows.push([]);
      elementButtons.push([]);
      rows[rowIndex].push(employee.user.name + ' ' + employee.user.surname);
      rows[rowIndex].push(employee.user.pesel);
      rows[rowIndex].push(employee.profile.position);
      rows[rowIndex].push(employee.instructorProfile ? `Tak (${employee.instructorProfile.irn})` : 'Nie');
      rows[rowIndex].push(employee.user.email);
      rows[rowIndex].push(employee.user.phone);
      rows[rowIndex].push(employee.user.isActive ? 'Tak' : 'Nie');
      elementButtons[rowIndex].push(new TableButton('edit', employee.user.id, '', this.employeeEdit.bind(this)));
      if (!employee.user.isActive) {
        elementButtons[rowIndex].push(new TableButton('button', employee.user.id, 'Aktywuj', this.employeeActivate.bind(this)));
      } else {
        elementButtons[rowIndex].push(new TableButton('button', employee.user.id, 'Dezaktywuj', this.employeeDeactivate.bind(this)));
      }
      rowIndex = rowIndex + 1;
    }
    this.employeesTable = new ExtendedTable(headers, rows, filters, elementButtons);
  }

  employeeEdit(employeeId, event) {
    this.router.navigate(['/' + APP_ROUTES.editEmployee + `/${employeeId}`]);
  }

  employeeActivate(employeeId, event) {
    const user = this.employees.find(employee => employee.user.id === employeeId).user;
    this.usersService.activateUser(user).subscribe(response => {
        user.isActive = true;
        this.initTable();
        this.alertService.success(`Aktywowano konto ${user.name} ${user.surname}`, autoCloseOptions);
      },
      error => {
        this.alertService.error(`Błąd podczas aktywacji konta ${user.name} ${user.surname}`, autoCloseOptions);
      });
  }

  employeeDeactivate(employeeId, event) {
    const user = this.employees.find(employee => employee.user.id === employeeId).user;
    this.usersService.deactivateUser(user).subscribe(response => {
        user.isActive = false;
        this.initTable();
        this.alertService.success(`Dezaktywowano konto ${user.name} ${user.surname}`, autoCloseOptions);
      },
      error => {
        this.alertService.error(`Błąd podczas dezaktywacji konta ${user.name} ${user.surname}`, autoCloseOptions);
      });
  }
}
