import { Component, OnInit, Input } from '@angular/core';
import { StudentsService } from '../../../../services/students.service';
import { StudentPresence } from '../models/student-presence';
import { LectureService } from '../../services/lecture.service';
import { AuthService } from '../../../../../../../auth/services/auth.service';
import { STAFF_PERMISSIONS } from '../../../.././../../routes-config/routes-config';
@Component({
  selector: 'app-presence',
  templateUrl: './presence.component.html',
  styleUrls: ['./presence.component.css']
})
export class PresenceComponent implements OnInit {
  @Input() lectureId: number;

  public students: StudentPresence[];
  public showSaveButton = false;
  public currentUser;
  public STAFF_PERMISSIONS = STAFF_PERMISSIONS;

  constructor(private studentsService: StudentsService, private lectureService: LectureService, private authService: AuthService) { }

  ngOnInit(): void {
    this.currentUser = this.authService.currentUser.value;
    this.students = this.studentsService.getLectureStudents();
    const presences = this.lectureService.getLecturePresence(this.lectureId);

    if(!presences) {
      return;
    }

    for(let presence of presences) {
      const student = this.students.find(x => x.id == presence.id);
      student.isPresent = presence.isPresent;
    }
  }

  public showHideSaveButton(show: boolean) {
    this.showSaveButton = show;
  }

  public setStudentAsPresent(student: StudentPresence) {
    student.isPresent = true;
    this.showHideSaveButton(true);
  }

  public savePresence() {
    this.lectureService.saveLecturePresence(this.lectureId, this.students);

    this.showHideSaveButton(false);
  }
}
