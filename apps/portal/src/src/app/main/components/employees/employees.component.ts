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

@Component({
  selector: 'app-employees',
  templateUrl: './employees.component.html',
  styleUrls: ['./employees.component.scss']
})
export class EmployeesComponent implements OnInit {
  employeesTable: ExtendedTable;
  STAFF_PERMISSIONS = STAFF_PERMISSIONS;
  APP_ROUTES = APP_ROUTES;
  employeeProfiles: EmployeeProfile[] = [];
  employeeOrganisations: UserOrganisation[] = [];
  employees: Employee[] = [];

  constructor(private dataService: TableDataService, private employeeService: EmployeesService,
    private usersService: UsersService, private router: Router, private alertService: AlertService) {}

  ngOnInit() {
    this.initTableData();
  }

  initEmployeeProfiles() {
    this.employeeService.getEmployeeProfiles().subscribe((profiles) => {
      for (const profile of profiles) {
        const currentProfile = this.usersService.getEmployeeProfileFromResponse(profile);
        this.employeeProfiles.push(currentProfile);
      }
      this.initEmployeeOrganisations();
    });
  }

  initEmployeeOrganisations() {
    this.usersService.getUserOrganisationsFromActiveOrganisation().subscribe((userOrganisations) => {
      for (const userOrganisation of userOrganisations) {
        const currentOrganisation = this.usersService.getUserOrganisationFromResponse(userOrganisation);
        this.employeeOrganisations.push(currentOrganisation);
      }
      this.initEmployees();
    });
  }

  initEmployees() {
    this.employeeService.getEmployees().subscribe((employees) => {
      for (const employee of employees) {
        const currentProfile = this.employeeProfiles.find(profile => profile.userId === employee.uuid);
        const currentOrganisation = this.employeeOrganisations.find(organisation => organisation.userId === employee.uuid);
        const currentUser = this.usersService.getUserFromResponse(employee);
        const currentEmployee = new Employee(
          currentUser,
          currentProfile,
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
      'Email',
      'Telefon',
      'Aktywny',
      'Akcje',
    ];
    const filters: string[] = [
      'Pracownik',
      'Pesel',
      'Stanowisko',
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
    this.router.navigate(['/' + APP_ROUTES.editEmlpoyee + `/${employeeId}`]);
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
