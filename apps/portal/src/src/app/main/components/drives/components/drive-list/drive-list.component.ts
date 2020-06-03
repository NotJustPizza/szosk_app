import { Component, OnInit } from '@angular/core';
import interactionPlugin from '@fullcalendar/interaction';
import timeGridPlugin from '@fullcalendar/timegrid';
import { DrivesRequestingService } from '../../services/drives-requesting.service';
import { Instructor } from '../../models/instructor';
import { ExtendedTable } from 'src/app/shared/models/table/extended-table';
import { TableButton } from 'src/app/shared/models/table/table-button';
import { AlertService } from 'src/app/shared/services/alert.service';
import { autoCloseOptions } from 'src/app/shared/models/alert/alert-options';
import { DriveRequestPreviewComponent } from './drive-request-preview/drive-request-preview.component';
import { NgbModal } from '@ng-bootstrap/ng-bootstrap';
import { Drive } from '../../models/drive';
import { AuthService } from 'src/app/auth/services/auth.service';

@Component({
  selector: 'app-drive-list',
  templateUrl: './drive-list.component.html',
  styleUrls: ['./drive-list.component.css'],
})
export class DriveListComponent implements OnInit {
  instructorsTable: ExtendedTable;
  instructors: Instructor[];
  calendarOptions;
  studentId: number;
  selectedInstructor: Instructor;
  instructorSelected = false;

  constructor(
    private drivesRequestingService: DrivesRequestingService,
    private authService: AuthService,
    private alertService: AlertService,
    private modalService: NgbModal) {
  }

  ngOnInit() {
    this.initTable();
    // to do
    this.studentId = 1;
    this.initCalendarOptions();
  }

  initTable() {
    this.instructors = this.drivesRequestingService.getAllInstructors();
    const headers: string[] = [
      'Instruktor',
      'Kategoria',
      'Godziny jazd',
      'Wybór'
    ];
    const filters: string[] = [
      'Instruktor',
      'Kategoria',
      'Godziny jazd',
    ];
    const rows: string[][] = [];
    const elementButtons: TableButton[][] = [];
    let rowIndex = 0;
    for (const instructor of this.instructors) {
      rows.push([]);
      elementButtons.push([]);
      rows[rowIndex].push(instructor.firstName + ' ' + instructor.lastName);
      rows[rowIndex].push(instructor.categories.join(', '));
      rows[rowIndex].push(instructor.workingHoursFrom + ' - ' + instructor.workingHoursTo);
      elementButtons[rowIndex].push(new TableButton('select', instructor.id, this.instructorChoosen.bind(this)));
      rowIndex = rowIndex + 1;
    }
    this.instructorsTable = new ExtendedTable(headers, rows, filters, elementButtons);
  }

  initCalendarOptions() {
    this.calendarOptions = {
      plugins: [timeGridPlugin, interactionPlugin],
      eventClick: this.eventClick.bind(this),
      dateClick: this.dateClick.bind(this),
      titleFormat: { year: 'numeric', month: 'long', day: '2-digit' },
      editable: true,
      selectable: false,
      minTime: '0:00',
      maxTime: '24:00',
      slotDuration: '1:00:00',
      locale: 'pl',
      header: {
        left: 'prev',
        center: 'title',
        right: 'next'
      },
      events: []
    };
  }

  instructorChoosen(instructorId, event) {
    this.selectedInstructor = this.drivesRequestingService.getInstructorById(instructorId);
    this.getSelectedInstructorEvents();
    this.calendarOptions.minTime = this.selectedInstructor.workingHoursFrom;
    this.calendarOptions.maxTime = this.selectedInstructor.workingHoursTo;
    this.instructorSelected = true;
  }

  eventClick(info) {
    this.alertService.warn('Ten termin został już zarezerwowany', autoCloseOptions);
  }

  driveConfirmed(drive) {
    this.drivesRequestingService.addInstructorEvent(drive);
    this.getSelectedInstructorEvents();
  }

  openModal(drive: Drive) {
    const modalRef = this.modalService.open(DriveRequestPreviewComponent);
    modalRef.componentInstance.drive = drive;
    modalRef.componentInstance.result.subscribe((drive) => {
      this.driveConfirmed(drive);
    });
  }

  dateClick(info) {
    if (this.calendarOptions.events.some(x => new Date(x.start).getTime() === new Date(info.dateStr).getTime())) {
      this.eventClick(info);
    } else {
      const drive = this.drivesRequestingService.createDrive(this.selectedInstructor.id, this.studentId, new Date(info.dateStr), 'A');
      this.openModal(drive);
      this.getSelectedInstructorEvents();
    }
  }

  getSelectedInstructorEvents() {
    this.calendarOptions.events = this.drivesRequestingService.getInstructorEvents(this.selectedInstructor.id);
  }
}
