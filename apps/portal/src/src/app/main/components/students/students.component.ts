import { Component, OnInit } from '@angular/core';
import { TableDataService } from 'src/app/shared/services/table-data.service';
import {ExtendedTable} from '../../../shared/models/table/extended-table';
import {TableButton} from '../../../shared/models/table/table-button';
import {StudentsService} from './services/students.services';
import {Student} from './models/student';
import {StudentProfile} from './models/studentProfile';
import { APP_ROUTES, STAFF_PERMISSIONS } from '../../routes-config/routes-config';
import {UserOrganisation} from '../../../shared/models/users/user-organisation-model';
import {User} from '../../../shared/models/users/user-model';
import {autoCloseOptions} from '../../../shared/models/alert/alert-options';
import {AlertService} from '../../../shared/services/alert.service';
import {Router} from "@angular/router";

@Component({
  selector: 'app-students',
  templateUrl: './students.component.html',
  styleUrls: ['./students.component.scss']
})
export class StudentsComponent implements OnInit {
  studentsTable: ExtendedTable;
  STAFF_PERMISSIONS = STAFF_PERMISSIONS;
  APP_ROUTES = APP_ROUTES;
  studentProfiles: StudentProfile[] = [];
  studentOrganisations: UserOrganisation[] = [];
  students: Student[] = [];

  constructor(private dataService: TableDataService, private studentsService: StudentsService,
    private router: Router, private alertService: AlertService) { }

  ngOnInit() {
    this.initTableData();
  }

  initStudentProfiles() {
    this.studentsService.getStudentProfiles().subscribe((profiles) => {
      for (const profile of profiles) {
        const currentProfile = new StudentProfile(
          profile.uuid,
          profile.user,
          profile.pkk
        );
        this.studentProfiles.push(currentProfile);
      }
      this.initStudentOrganisations();
   });
  }

  initStudentOrganisations() {
    this.studentsService.getStudentUserOrganisations().subscribe((studentOrganisations) => {
      for (const studentOrganisation of studentOrganisations) {
        const currentOrganisation = new UserOrganisation(
          studentOrganisation.uuid,
          studentOrganisation.organisation,
          studentOrganisation.user,
          studentOrganisation.is_owner,
          studentOrganisation.is_instructor,
          studentOrganisation.is_employee,
          studentOrganisation.is_student,
          studentOrganisation.is_active,
          studentOrganisation.drive_hours,
          studentOrganisation.drive_hours_limit,
        );
        this.studentOrganisations.push(currentOrganisation);
      }
      this.initStudents();
   });
  }

  initStudents() {
    this.studentsService.getStudents().subscribe((students) => {
      for (const student of students) {
        const currentProfile = this.studentProfiles.find(profile => profile.userId === student.uuid);
        const currentOrganisation = this.studentOrganisations.find(organisation => organisation.userId === student.uuid);
        const currentUser = new User(
          student.uuid,
          student.pesel,
          student.name,
          student.surname,
          student.email,
          student.phone,
          student.is_active,
          student.student_profile,
          student.employee_profile,
          student.instructor_profile,
        );
        const currentStudent = new Student(
          currentUser,
          currentProfile,
          currentOrganisation
        );
        this.students.push(currentStudent);
      }
      this.initTable();
   });
  }

  initTableData() {
    this.initStudentProfiles();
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
      this.studentsService.activateStudent(user).subscribe(response => {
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
      this.studentsService.deactivateStudent(user).subscribe(response => {
        user.isActive = false;
        this.initTable();
        this.alertService.success(`Dezaktywowano konto ${user.name} ${user.surname}`, autoCloseOptions);
      },
      error => {
        this.alertService.error(`Błąd podczas dezaktywacji konta ${user.name} ${user.surname}`, autoCloseOptions);
      });
    }

}
