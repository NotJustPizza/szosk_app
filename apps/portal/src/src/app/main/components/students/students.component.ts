import { Component, OnInit } from '@angular/core';
import { TableDataService } from 'src/app/shared/services/table-data.service';
import {ExtendedTable} from '../../../shared/models/table/extended-table';
import {TableButton} from '../../../shared/models/table/table-button';
import {StudentsService} from './services/students.services';
import {Student} from '../../../shared/models/users/student';
import { APP_ROUTES, STAFF_PERMISSIONS } from '../../routes-config/routes-config';
import {autoCloseOptions} from '../../../shared/models/alert/alert-options';
import {AlertService} from '../../../shared/services/alert.service';
import {Router} from '@angular/router';
import {UsersService} from '../../../shared/services/users/users.service';
import {tap} from 'rxjs/operators';

@Component({
  selector: 'app-students',
  templateUrl: './students.component.html',
  styleUrls: ['./students.component.scss']
})
export class StudentsComponent implements OnInit {
  studentsTable: ExtendedTable;
  STAFF_PERMISSIONS = STAFF_PERMISSIONS;
  APP_ROUTES = APP_ROUTES;
  students: Student[] = [];
  private componentsToLoad = 3;
  private componentsLoaded = 0;

  constructor(private dataService: TableDataService, private studentsService: StudentsService,
    private usersService: UsersService, private router: Router, private alertService: AlertService) {}

  ngOnInit() {
    this.initStudents().subscribe((students) => {
      for (const student of students) {
        const currentUser = this.usersService.getUserFromResponse(student);
        const currentStudent = new Student(
          currentUser,
          null,
          null,
          null
        );
        this.students.push(currentStudent);
      }
      this.onLoaded();
      this.initStudentProfiles();
      this.initUserOrganisations();
    });
  }

  private onLoaded() {
    this.componentsLoaded += 1;
    if (this.componentsLoaded === this.componentsToLoad) {
      this.initTable();
    }
  }

  initStudents() {
    return this.studentsService.getStudents().pipe(tap(data => {}));
  }

  initStudentProfiles() {
    this.studentsService.getStudentProfiles().subscribe((profiles) => {
      for (const profile of profiles) {
        const currentProfile = this.usersService.getStudentProfileFromResponse(profile);
        this.students.find(student => student.user.id === currentProfile.userId).profile = currentProfile;
      }
      this.onLoaded();
    });
  }

  initUserOrganisations() {
    this.usersService.getUserOrganisationsFromActiveOrganisation().subscribe((userOrganisationsResponse) => {
      for (const userOrganisation of userOrganisationsResponse) {
        const currentOrganisation = this.usersService.getUserOrganisationFromResponse(userOrganisation);
        if (this.students.some(x => x.user.id === currentOrganisation.userId)) {
          this.students.find(student => student.user.id === currentOrganisation.userId).userOrganisation = currentOrganisation;
        }
      }
      this.onLoaded();
    });
  }

  initTable() {
    const headers: string[] = [
      'Kursant',
      'Pesel',
      'Pkk',
      'Jazdy',
      'Email',
      'Telefon',
      'Aktywny',
      'Akcje',
    ];
    const filters: string[] = [
      'Kursant',
      'Pesel',
      'Pkk',
      'Email',
      'Telefon',
      'Aktywny',
    ];
    const rows: string[][] = [];
    const elementButtons: TableButton[][] = [];
    let rowIndex = 0;
    for (const student of this.students) {
      rows.push([]);
      elementButtons.push([]);
      rows[rowIndex].push(student.user.name + ' ' + student.user.surname);
      rows[rowIndex].push(student.user.pesel);
      rows[rowIndex].push(student.profile.pkk);
      rows[rowIndex].push(student.userOrganisation.driveHours + '/' + student.userOrganisation.driveHoursLimit + ' godzin');
      rows[rowIndex].push(student.user.email);
      rows[rowIndex].push(student.user.phone);
      rows[rowIndex].push(student.user.isActive ? 'Tak' : 'Nie');
      elementButtons[rowIndex].push(new TableButton('edit', student.user.id, '', this.studentEdit.bind(this)));
      if (!student.user.isActive) {
        elementButtons[rowIndex].push(new TableButton('button', student.user.id, 'Aktywuj', this.studentActivate.bind(this)));
      } else {
        elementButtons[rowIndex].push(new TableButton('button', student.user.id, 'Dezaktywuj', this.studentDeactivate.bind(this)));
      }
      rowIndex = rowIndex + 1;
    }
    this.studentsTable = new ExtendedTable(headers, rows, filters, elementButtons);
  }

  studentEdit(studentId, event) {
    this.router.navigate(['/' + APP_ROUTES.editStudent + `/${studentId}`]);
  }

  studentActivate(studentId, event) {
    const user = this.students.find(student => student.user.id === studentId).user;
    this.usersService.activateUser(user).subscribe(response => {
        user.isActive = true;
        this.initTable();
        this.alertService.success(`Aktywowano konto ${user.name} ${user.surname}`, autoCloseOptions);
      },
      error => {
        this.alertService.error(`Błąd podczas aktywacji konta ${user.name} ${user.surname}`, autoCloseOptions);
      });
  }

  studentDeactivate(studentId, event) {
    const user = this.students.find(student => student.user.id === studentId).user;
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
