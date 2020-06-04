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
import { CalendarService } from 'src/app/shared/services/calendar-service';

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
  studentCategories: string[];
  selectedInstructor: Instructor;
  instructorSelected = false;

  constructor(
    private drivesRequestingService: DrivesRequestingService,
    private authService: AuthService,
    private alertService: AlertService,
    private calendarService: CalendarService,
    private modalService: NgbModal) {
  }

  ngOnInit() {
    // to do
    this.studentId = 1;
    this.studentCategories = this.drivesRequestingService.getStudentCategories(this.studentId);
    this.initTable();
    this.initCalendarOptions();
  }

  initTable() {
    this.instructors = this.drivesRequestingService.getCategoriesInstructors(this.studentCategories);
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
      rows[rowIndex].push(this.calendarService.workingHoursAsString(instructor.workingHours));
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
      editable: false,
      selectable: false,
      minTime: '0:00',
      maxTime: '24:00',
      slotDuration: '0:30:00',
      locale: 'pl',
      header: {
        left: 'prev',
        center: 'title',
        right: 'next'
      },
      businessHours: {
        daysOfWeek: [ 1, 2, 3, 4, 5, 6, 7 ],
        startTime: '00:00',
        endTime: '24:00',
      },
      events: []
    };
  }

  instructorChoosen(instructorId, event) {
    this.selectedInstructor = this.drivesRequestingService.getInstructorById(instructorId);
    this.getSelectedInstructorEvents();
    this.calendarOptions = this.calendarService.getCalendarOptionsForHours(this.calendarOptions, this.selectedInstructor.workingHours);
    this.instructorSelected = true;
  }

  eventClick(info) {
    this.alertService.warn('Ten termin został już zarezerwowany', autoCloseOptions);
  }

  driveConfirmed(drive: Drive) {
    this.drivesRequestingService.addDriveEvent(drive);
    this.getSelectedInstructorEvents();
  }

  openModal(drive: Drive) {
    const modalRef = this.modalService.open(DriveRequestPreviewComponent);
    modalRef.componentInstance.drive = drive;
    modalRef.componentInstance.categories = this.drivesRequestingService.getInstructorPossibleCategories(this.selectedInstructor.id,
      this.studentCategories);
    modalRef.componentInstance.workingHours = this.selectedInstructor.workingHours;
    modalRef.componentInstance.durations = this.drivesRequestingService.getDriveDurations();
    modalRef.componentInstance.result.subscribe((createdDrive: Drive) => {
      this.driveConfirmed(createdDrive);
    });
  }

  dateClick(info) {
      const drive = this.drivesRequestingService.createDrive(this.selectedInstructor.id, this.studentId,
        new Date(info.dateStr), this.drivesRequestingService.getDriveMinDuration(), '');
      if (this.drivesRequestingService.canAddDriveEvent(drive)) {
        this.openModal(drive);
      } else {
        this.alertService.warn('Nie możesz zarezerwować tego terminu', autoCloseOptions);
      }
  }

  getSelectedInstructorEvents() {
    this.calendarOptions.events = this.drivesRequestingService.getInstructorEvents(this.selectedInstructor.id);
  }
}
