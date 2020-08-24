import { Component, OnInit } from '@angular/core';
import {DrivesService} from '../../../../../shared/services/drives/drives.service';
import {AuthService} from "../../../../../auth/services/auth.service";
import {Drive} from "../../../../../shared/models/drives/drive";
import {CalendarService} from "../../../../../shared/services/calendar-service";

@Component({
  selector: 'app-instructor-dashboard',
  templateUrl: './instructor-dashboard.component.html',
  styleUrls: ['./instructor-dashboard.component.scss']
})
export class InstructorDashboardComponent implements OnInit {

  private categoriesEarliestDrives = new Map<string, Drive>();
  constructor(private authService: AuthService, private drivesService: DrivesService,
              private calendarService: CalendarService) { }

  ngOnInit() {
    this.drivesService.getInstructorDrivesFromActiveOrganisation(this.authService.currentUser.value.id).subscribe((drives) => {
      this.categoriesEarliestDrives = this.drivesService.getEarliestDrivesForEachDriveCategory(drives);
    });
  }
}
