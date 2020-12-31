import { Component, OnInit } from '@angular/core';
import { Table } from 'src/app/shared/models/table/table';
import { TableButton } from 'src/app/shared/models/table/table-button';
import { ExtendedTable } from 'src/app/shared/models/table/extended-table';
import { APP_ROUTES } from 'src/app/main/routes-config/routes-config';
import {ActivatedRoute, Router} from '@angular/router';
import { STAFF_PERMISSIONS } from '../../../../routes-config/routes-config';
import { User } from '../../../../../auth/models/user';
import { AuthService } from '../../../../../auth/services/auth.service';
import {LecturesService} from "../../../../../shared/services/lectures/lectures.service";
import {Lecture} from "../../../../../shared/models/lectures/lecture";
import {StudentGroupsService} from "../../../../../shared/services/student-groups/student-groups.service";
import {LectureGroup} from "../../../../../shared/models/student-groups/lecture-group";
import {StudentsService} from "../../../students/services/students.services";
import {User as Student} from "../../../../../shared/models/users/user-model";

@Component({
  selector: 'app-lectures',
  templateUrl: './lectures.component.html',
  styleUrls: ['./lectures.component.scss']
})
export class LecturesComponent implements OnInit {
  public lecturesTable: Table;
  public showPresenceTab = false;
  public APP_ROUTES = APP_ROUTES;
  public lectureForPresence: Lecture;
  public STAFF_PERMISSIONS = STAFF_PERMISSIONS;
  private currentUser: User;
  private lectures: Lecture[] = [];
  private groupId;
  private group: LectureGroup;
  public groupStudents = [];

  constructor(private lectureService: LecturesService,
              private studentsService: StudentsService,
              private studentGroupsService: StudentGroupsService,
              private router: Router,
              private authService: AuthService,
              private route: ActivatedRoute) { }

  ngOnInit() {
    this.groupId = this.route.snapshot.paramMap.get('groupId');
    this.currentUser = this.authService.currentUser.value;

    this.studentGroupsService.getLectureGroupById(this.groupId).subscribe(group => {
      this.group = group;
       this.studentsService.getStudents().subscribe(students => {
         for (const student of students) {
           if (group.studentIds.some(i => i === student.id)) {
             this.groupStudents.push({id: student.id, fullName: student.name + ' ' + student.surname});
           }
         }
      });
    });

    this.lectureService.getLectures(this.groupId).subscribe(lectures => {
      this.lectures = lectures;
      this.initTable();
    });
  }

  initTable() {

    const headers: string[] = [
      'Wykład',
      'Data rozpoczęcia',
      'Data zakończenia',
      'Akcje'
    ];
    const filters: string[] = [
      'Wykład',
    ];
    const rows: string[][] = [];
    const elementButtons: TableButton[][] = [];
    let rowIndex = 0;

    for (const lecture of this.lectures) {
      rows.push([]);
      elementButtons.push([]);
      rows[rowIndex].push(lecture.name);
      rows[rowIndex].push(lecture.startDate.toLocaleString());
      rows[rowIndex].push(lecture.endDate.toLocaleString());

      elementButtons[rowIndex].push(new TableButton('edit', lecture.id, '', this.editLecture.bind(this), STAFF_PERMISSIONS));
      // elementButtons[rowIndex].push(new TableButton('delete', lecture.id, '', this.deleteLecture.bind(this), STAFF_PERMISSIONS));
      elementButtons[rowIndex].push(new TableButton('button', lecture.id, 'Obecność', this.showPresence.bind(this)));

      rowIndex = rowIndex + 1;
    }

    this.lecturesTable = new ExtendedTable(headers, rows, filters, elementButtons);
  }

  public showPresence(lectureId, event) {
    this.showPresenceTab = !this.showPresenceTab;
    const lecture = this.lectures.find(l => l.id === lectureId);

    if (lecture !== this.lectureForPresence && !this.showPresenceTab) {
      this.lectureForPresence = lecture;
      setTimeout( () => { this.showPresenceTab = true; }, 100 );
      return;
    }

    this.lectureForPresence = lecture;
    return;
  }

  private editLecture(lectureId, event) {
    this.router.navigate([`/${APP_ROUTES.editLecture}/${lectureId}`]);
  }

  private deleteLecture(lectureId) {
    //this.lectureService.deleteLecture(lectureId);
    this.initTable();
  }

  private getAddLecturePath() {
    return ['/' + APP_ROUTES.addLecture + `/${this.groupId}`];
  }
}
