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

@Component({
  selector: 'app-lectures',
  templateUrl: './lectures.component.html',
  styleUrls: ['./lectures.component.scss']
})
export class LecturesComponent implements OnInit {
  public lecturesTable: Table;
  public showPresenceTab = false;
  public APP_ROUTES = APP_ROUTES;
  public lectureIdForPresence: number;
  public STAFF_PERMISSIONS = STAFF_PERMISSIONS;
  private currentUser: User;
  private lectures: Lecture[] = [];
  private groupId;

  constructor(private lectureService: LecturesService,
              private router: Router,
              private authService: AuthService,
              private route: ActivatedRoute) { }

  ngOnInit() {
    this.groupId = this.route.snapshot.paramMap.get('groupId');
    this.currentUser = this.authService.currentUser.value;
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

    if(lectureId != this.lectureIdForPresence && !this.showPresenceTab) {
      this.lectureIdForPresence = lectureId;
      setTimeout( () => { this.showPresenceTab = true; }, 100 );
      return;
    }

    this.lectureIdForPresence = lectureId;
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
