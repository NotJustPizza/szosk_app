import { Component, OnInit, Input, EventEmitter, Output } from '@angular/core';
import { NgbActiveModal } from '@ng-bootstrap/ng-bootstrap';
import { AlertService } from 'src/app/shared/services/alert.service';
import { autoCloseOptions } from 'src/app/shared/models/alert/alert-options';
import { Drive } from '../../../models/drive';
import { DrivesRequestingService } from '../../../services/drives-requesting.service';
import { CalendarService } from 'src/app/shared/services/calendar-service';
import {WorkingHours} from '../../../../../../shared/models/users/working-hours';

@Component({
  selector: 'app-preview',
  templateUrl: './drive-request-preview.component.html',
  styleUrls: ['./drive-request-preview.component.scss'],
})
export class DriveRequestPreviewComponent implements OnInit {
  @Input() drive: Drive;
  @Output() result: EventEmitter<any> = new EventEmitter();
  public categories = [];
  public durations = [];
  public selectedCategory: string;
  public selectedDuration: number;
  public workingHours: WorkingHours[];
  public startTime;
  public minTime;
  public maxTime;

  constructor(
    public activeModal: NgbActiveModal,
    private alertService: AlertService,
    private driveRequestingService: DrivesRequestingService,
    private calendarService: CalendarService) {}

  ngOnInit() {
    this.selectedCategory = this.categories[0];
    this.selectedDuration = this.durations[0];
    this.startTime = this.drive.startDate.toLocaleTimeString();
    this.minTime = this.calendarService.getDateDayStartTime(this.drive.startDate, this.drive.instructor.workingHours);
    this.maxTime = this.calendarService.getDateDayEndTime(this.drive.endDate, this.drive.instructor.workingHours);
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

  public confirm() {
    if (this.driveRequestingService.canAddDriveEvent(this.drive)) {
      this.drive.category = this.selectedCategory;
      this.alertService.success('Zarezerwowano termin. Trwa oczekiwanie na akceptację.', autoCloseOptions);
      this.result.emit(this.drive);
      this.activeModal.close();
    } else {
      this.alertService.warn('Podano nieprawidłowy termin lub ten termin został już zarezerwowany', autoCloseOptions);
    }
  }
}
