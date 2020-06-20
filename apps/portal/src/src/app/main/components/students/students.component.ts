import { Component, OnInit } from '@angular/core';
import { TableDataService } from 'src/app/shared/services/table-data.service';
import {ExtendedTable} from "../../../shared/models/table/extended-table";
import {TableButton} from "../../../shared/models/table/table-button";
import {StudentsService} from "./services/students.services";
import {Student} from "./models/student";
import {StudentProfile} from "./models/studentProfile";
import { APP_ROUTES, STAFF_PERMISSIONS } from '../../routes-config/routes-config';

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
  students: Student[] = [];

  constructor(private dataService: TableDataService, private studentsService: StudentsService) { }

  ngOnInit() {
    this.initTableData();
  }

  initTableData() {
    this.studentsService.getStudentProfiles().subscribe((profiles) => {
      for (const profile of profiles) {
        const currentProfile = new StudentProfile(
          profile.user,
          profile.pkk,
          profile.drive_hours,
          profile.drive_hours_limit
        );
        this.studentProfiles.push(currentProfile);
      }
   });
    this.studentsService.getStudents().subscribe((students) => {
      for (const student of students) {
        const currentProfile = this.studentProfiles.find(profile => profile.user_id === student.uuid);
        const currentStudent = new Student(
          student.uuid,
          student.pesel,
          student.name,
          student.surname,
          student.email,
          student.phone,
          student.isActive,
          currentProfile
        );
        this.students.push(currentStudent);
      }
      this.initTable();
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
      rows[rowIndex].push(student.name + ' ' + student.surname);
      rows[rowIndex].push(student.pesel);
      rows[rowIndex].push(student.profile.pkk);
      rows[rowIndex].push(student.profile.driveHours + '/' + student.profile.driveHoursLimit + ' godzin');
      rows[rowIndex].push(student.email);
      rows[rowIndex].push(student.phone);
      rows[rowIndex].push(student.isActive ? 'Tak' : 'Nie');
      elementButtons[rowIndex].push(new TableButton('edit', student.id, '', this.studentEdit.bind(this)));
      if (!student.isActive) {
        elementButtons[rowIndex].push(new TableButton('button', student.id, 'Aktywuj', this.studentActivate.bind(this)));
      }
      rowIndex = rowIndex + 1;
    }
    this.studentsTable = new ExtendedTable(headers, rows, filters, elementButtons);
  }

    studentEdit(studentId, event) {
      console.log(studentId);
    }

    studentActivate(studentId, event) {
      console.log(studentId);
    }

}
