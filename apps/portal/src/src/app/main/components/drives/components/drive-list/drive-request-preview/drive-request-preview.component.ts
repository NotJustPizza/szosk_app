import { Component, OnInit, Input, EventEmitter, Output } from '@angular/core';
import { NgbActiveModal } from '@ng-bootstrap/ng-bootstrap';
import { AlertService } from 'src/app/shared/services/alert.service';
import { autoCloseOptions } from 'src/app/shared/models/alert/alert-options';
import { CalendarService } from 'src/app/shared/services/calendar-service';
import {WorkingHours} from '../../../../../../shared/models/users/working-hours';
import {Employee} from '../../../../../../shared/models/users/employee';
import {DrivesService} from '../../../../../../shared/services/drives/drives.service';
import {Drive} from '../../../../../../shared/models/drives/drive';

@Component({
  selector: 'app-preview',
  templateUrl: './drive-request-preview.component.html',
  styleUrls: ['./drive-request-preview.component.scss'],
})
export class DriveRequestPreviewComponent implements OnInit {
  @Input() drive: Drive;
  @Output() result: EventEmitter<any> = new EventEmitter();
  public responseErrorMessage = '';
  public allCategories = [];
  public categories = [];
  public durations = [];
  public selectedCategory: string;
  public selectedDuration: number;
  public workingHours: WorkingHours[];
  public instructor: Employee;
  public startTime;
  public minTime;
  public maxTime;
  public drives;

  constructor(
    public activeModal: NgbActiveModal,
    private alertService: AlertService,
    private drivesService: DrivesService,
    private calendarService: CalendarService) {}

  ngOnInit() {
    this.selectedDuration = this.durations[0];
    this.startTime = this.drive.startDate.toLocaleTimeString();
    this.minTime = this.calendarService.getDateDayStartTime(this.drive.startDate, this.workingHours);
    this.maxTime = this.calendarService.getDateDayEndTime(this.drive.endDate, this.workingHours);
    this.selectedCategory = this.categories[0];
    // TODO
    // this.minTime = this.calendarService.getDateDayStartTime(this.drive.startDate, this.drive.instructor.workingHours);
    // this.maxTime = this.calendarService.getDateDayEndTime(this.drive.endDate, this.drive.instructor.workingHours);
  }

  startDateTimeString() {
    return this.drive.startDate.toLocaleDateString();
  }

  endDateTimeString() {
    return this.drive.endDate.toLocaleDateString() + ', godzina ' + this.drive.endDate.toLocaleTimeString();
  }

  public onStartTimeChange() {
    const driveStartDate = this.drive.startDate;
    const startTimeSplitted = this.startTime.split(':');
    const startTimeHour = startTimeSplitted[0];
    const startTimeMinute = startTimeSplitted[1];
    this.drive.startDate = new Date(driveStartDate.getFullYear(), driveStartDate.getMonth(),
      driveStartDate.getDate(), startTimeHour, startTimeMinute);
    this.updateEndDate();
  }

  public onSelectedDurationChange() {
    this.updateEndDate();
  }

  public updateEndDate() {
    this.drive.endDate = new Date(this.drive.startDate);
    this.drive.endDate.setMinutes(this.drive.endDate.getMinutes() + this.selectedDuration * 60);
  }

  showErrorMessage(message) {
    this.responseErrorMessage = message;
  }

  public confirm() {
    this.drivesService.getInstructorDrivesFromActiveOrganisation(this.instructor.user.id).subscribe(drivesResponse => {
      const drives = this.drivesService.getDrivesFromResponse(drivesResponse);
      const calendarEvents = this.drivesService.getDrivesAsCalendarEvents(drives);
      // TODO
      // this.instructor.instructorProfile.workingHours
      if (this.drivesService.canCreateDriveEvent(this.drive, calendarEvents, this.workingHours)) {
        this.drive.categoryId = this.selectedCategory;
        this.drivesService.createDriveForActiveOrganisation(this.drive).subscribe((createdDriveResponse) => {
          this.alertService.success('Zarezerwowano termin. Trwa oczekiwanie na akceptację.', autoCloseOptions);
        }, error => { this.showErrorMessage('Wystąpił błąd.'); });
        this.result.emit(this.drive);
        this.activeModal.close();
      } else {
        this.showErrorMessage('Podano nieprawidłowy termin lub ten termin został już zarezerwowany');
      }
    });
  }
}
