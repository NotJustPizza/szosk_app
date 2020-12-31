import { Component, OnInit, Input } from '@angular/core';
import { StudentsService } from '../../../../services/students.service';
import { StudentPresence } from '../models/student-presence';
import { AuthService } from '../../../../../../../auth/services/auth.service';
import {APP_ROUTES, STAFF_PERMISSIONS} from '../../../.././../../routes-config/routes-config';
import {Lecture} from '../../../../../../../shared/models/lectures/lecture';
import {LecturesService} from '../../../../../../../shared/services/lectures/lectures.service';
import {autoCloseOptions} from "../../../../../../../shared/models/alert/alert-options";
import {AlertService} from "../../../../../../../shared/services/alert.service";
@Component({
  selector: 'app-presence',
  templateUrl: './presence.component.html',
  styleUrls: ['./presence.component.css']
})
export class PresenceComponent implements OnInit {
  @Input() groupStudents;
  @Input() lecture: Lecture;

  public students: StudentPresence[] = [];
  public showSaveButton = false;
  public currentUser;
  public STAFF_PERMISSIONS = STAFF_PERMISSIONS;

  constructor(private studentsService: StudentsService, private lecturesService: LecturesService, private authService: AuthService,
              private alertService: AlertService) { }

  ngOnInit(): void {
    this.currentUser = this.authService.currentUser.value;
    for (const student of this.groupStudents) {
      this.students.push({
        id: student.id,
        name: student.fullName,
        isPresent: this.lecture.attendantIds.some(a => a === student.id)
      });
    }
  }

  public showHideSaveButton(show: boolean) {
    this.showSaveButton = show;
  }

  public setStudentAsPresent(student: StudentPresence) {
    student.isPresent = !student.isPresent;
    this.showHideSaveButton(true);
  }

  public savePresence() {
    this.lecture.attendantIds = [];
    for (const student of this.students.filter(s => s.isPresent)) {
      this.lecture.attendantIds.push(student.id);
    }
    this.lecturesService.updateLecture(this.lecture).subscribe(result => {
        this.alertService.success('Zapisano', autoCloseOptions);
      }, error => {
        this.alertService.error('Błąd', autoCloseOptions);
      });

    this.showHideSaveButton(false);
  }
}
