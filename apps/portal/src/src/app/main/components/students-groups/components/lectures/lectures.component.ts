import { Component, OnInit } from '@angular/core';
import { TableDataService } from 'src/app/shared/services/table-data.service';
import { Table } from 'src/app/shared/models/table/table';
import { TableButton } from 'src/app/shared/models/table/table-button';
import { LectureService } from './services/lecture.service';
import { ExtendedTable } from 'src/app/shared/models/table/extended-table';
import { NgSelectStudent } from '../../models/ng-select-student';
import { APP_ROUTES } from 'src/app/main/routes-config/routes-config';
import { Router } from '@angular/router';
import { STAFF_PERMISSIONS } from '../../../../routes-config/routes-config';
import { User } from '../../../../../auth/models/user';
import { AuthService } from '../../../../../auth/services/auth.service';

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

  constructor(private lectureService: LectureService, private router: Router, private authService: AuthService) { }

  ngOnInit() {
    this.currentUser = this.authService.currentUser.value;
    this.initTable();
  }

  initTable() {
    const lectures = this.lectureService.getLectures();
    const headers: string[] = [
      'Wykład',
      'Stan',
      'Data rozpoczęcia',
      'Data zakońćzenia',
      'Notatka',
      'Akcje'
    ];
    const filters: string[] = [
      'Wykład',
    ];
    const rows: string[][] = [];
    const elementButtons: TableButton[][] = [];
    let rowIndex = 0;

    for (const lecture of lectures) {
      rows.push([]);
      elementButtons.push([]);
      rows[rowIndex].push(lecture.name);
      rows[rowIndex].push(lecture.state);
      rows[rowIndex].push(lecture.startDate.toLocaleDateString());
      rows[rowIndex].push(lecture.endDate.toLocaleDateString());
      rows[rowIndex].push(lecture.note);

      elementButtons[rowIndex].push(new TableButton('edit', lecture.id, '', this.editLecture.bind(this), STAFF_PERMISSIONS));
      elementButtons[rowIndex].push(new TableButton('delete', lecture.id, '', this.deleteLecture.bind(this), STAFF_PERMISSIONS));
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
    this.lectureService.deleteLecture(lectureId);
    this.initTable();
  }
}
