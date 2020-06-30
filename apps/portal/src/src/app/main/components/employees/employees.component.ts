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
import {Employee} from '../../../shared/models/users/employee';
import {tap} from 'rxjs/operators';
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
  private componentsToLoad = 4;
  private componentsLoaded = 0;

  constructor(private dataService: TableDataService, private employeeService: EmployeesService,
    private usersService: UsersService, private router: Router, private alertService: AlertService) {}

  ngOnInit() {
    this.initEmployees().subscribe(employees => {
      for (const employee of employees) {
        const currentUser = this.usersService.getUserFromResponse(employee);
        const currentEmployee = new Employee(
          currentUser,
          null,
          null,
          null,
          null
        );
        this.employees.push(currentEmployee);
      }
      this.onLoaded();
      this.initEmployeeProfiles();
      this.initInstructorProfiles();
      this.initUserOrganisations();
    });
  }

  private onLoaded() {
    this.componentsLoaded += 1;
    if (this.componentsLoaded === this.componentsToLoad) {
      this.initTable();
    }
  }

  initEmployeeProfiles() {
    this.employeeService.getEmployeeProfiles().subscribe((profiles) => {
      for (const profile of profiles) {
        const currentProfile = this.usersService.getEmployeeProfileFromResponse(profile);
        this.employees.find(employee => employee.user.id === currentProfile.userId).profile = currentProfile;
      }
      this.onLoaded();
    });
  }

  initInstructorProfiles() {
    this.employeeService.getInstructorProfiles().subscribe((profiles) => {
      for (const profile of profiles) {
        const currentProfile = this.usersService.getInstructorProfileFromResponse(profile);
        this.employees.find(employee => employee.user.id === currentProfile.userId).instructorProfile = currentProfile;
      }
      this.onLoaded();
    });
  }

  initUserOrganisations() {
    this.usersService.getUserOrganisationsFromActiveOrganisation().subscribe((userOrganisationsResponse) => {
      for (const userOrganisation of userOrganisationsResponse) {
        const currentOrganisation = this.usersService.getUserOrganisationFromResponse(userOrganisation);
        if (this.employees.some(x => x.user.id === currentOrganisation.userId)) {
          this.employees.find(employee => employee.user.id === currentOrganisation.userId).userOrganisation = currentOrganisation;
        }
      }
      this.onLoaded();
    });
  }

  initEmployees() {
    return this.employeeService.getEmployees().pipe(tap(data => {}));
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
      'Instruktor',
      'Email',
      'Telefon',
      'Aktywny',
    ];
    const rows: any[][] = [];
    const elementButtons: TableButton[][] = [];
    let rowIndex = 0;
    for (const employee of this.employees) {
      rows.push([]);
      elementButtons.push([]);
      rows[rowIndex].push(employee.user.name + ' ' + employee.user.surname);
      rows[rowIndex].push(employee.user.pesel);
      rows[rowIndex].push(employee.profile.position);
      rows[rowIndex].push(new TableButton(employee.instructorProfile ? 'greenBadge' : 'redBadge', employee.user.id,
        employee.instructorProfile ? `Tak (${employee.instructorProfile.irn})` : 'Nie', null));
      rows[rowIndex].push();
      rows[rowIndex].push(employee.user.email);
      rows[rowIndex].push(employee.user.phone);
      if (!employee.user.isActive) {
        rows[rowIndex].push(new TableButton('unchecked', employee.user.id, 'Nie', this.employeeActivate.bind(this)));
      } else {
        rows[rowIndex].push(new TableButton('checked', employee.user.id, 'Tak', this.employeeDeactivate.bind(this)));
      }
      elementButtons[rowIndex].push(new TableButton('edit', employee.user.id, '', this.employeeEdit.bind(this)));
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
