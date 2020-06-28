import {Component, OnInit} from '@angular/core';
import {DrivesService} from '../../../shared/services/drives/drives.service';
import {tap} from 'rxjs/operators';
import {TableButton} from '../../../shared/models/table/table-button';
import {ExtendedTable} from '../../../shared/models/table/extended-table';
import {Drive} from '../../../shared/models/drives/drive';
import {Category} from '../../../shared/models/categories/category';
import {User} from '../../../shared/models/users/user-model';
import {UsersService} from '../../../shared/services/users/users.service';
import {Router} from '@angular/router';
import {APP_ROUTES} from '../../routes-config/routes-config';
import {AuthService} from '../../../auth/services/auth.service';
import {Roles} from '../../../auth/models/user';
import timeGridPlugin from '@fullcalendar/timegrid';
import interactionPlugin from '@fullcalendar/interaction';
import {WorkingHours} from "../../../shared/models/users/working-hours";
import {CalendarService} from "../../../shared/services/calendar-service";

@Component({
  selector: 'app-drives',
  templateUrl: './drives.component.html',
  styleUrls: ['./drives.component.scss']
})
export class DrivesComponent implements OnInit {
  drivesTable: ExtendedTable;
  private drives: Drive[];
  categories: Category[] = [];
  studentUsers: User[] = [];
  instructorUsers: User[] = [];
  instructorFakeWorkingHours: WorkingHours[] = [
    new WorkingHours(1, '6:00', '18:00'),
    new WorkingHours(2, '6:00', '18:00'),
    new WorkingHours(3, '6:00', '18:00'),
    new WorkingHours(4, '6:00', '18:00'),
    new WorkingHours(5, '6:00', '18:00'),
  ];
  isUserInstructor = true;
  calendarOptions;
  private componentsToLoad = 4;
  private componentsLoaded = 0;

  constructor(private drivesService: DrivesService, private authService: AuthService,
    private usersService: UsersService, private calendarService: CalendarService, private router: Router) {}

  ngOnInit() {
    this.initCalendarOptions();
    this.usersService.getUserProfileByProfileId(this.usersService.getActiveUser().value.id, 'instructors')
    .subscribe(profileResponse => {
      const profile = this.usersService.getInstructorProfileFromResponse(profileResponse);
      if (!profile || !this.authService.currentUser.value.roles.includes(Roles.Instructor)) {
        this.isUserInstructor = false;
      }
      this.initDrives().subscribe((drivesResponse) => {
        const drives = this.drivesService.getDrivesFromResponse(drivesResponse);
        this.drives = drives.sort((a, b) => a.isFinalized < b.isFinalized ? -1 :
          a.isFinalized > b.isFinalized ? 1 : 0).sort((a, b) => a.startDate < b.startDate ? -1 :
          a.startDate > b.startDate ? 1 : 0);
        this.initStudents().subscribe((usersResponse) => {
          this.studentUsers = this.usersService.getUsersFromResponse(usersResponse);
          this.onLoaded();
        });
        this.initInstructors().subscribe((usersResponse) => {
          this.instructorUsers = this.usersService.getUsersFromResponse(usersResponse);
          this.onLoaded();
        });
        this.onLoaded();
      });
      this.initCategories();
    });
  }

  initStudents() {
    return this.usersService.getUsersFromActiveOrganisationWithFilters('has_student_profile=true').pipe(tap(data => {}));
  }

  initInstructors() {
    return this.usersService.getUsersFromActiveOrganisationWithFilters('has_instructor_profile=true').pipe(tap(data => {}));
  }

  initDrives() {
    if (this.isUserInstructor) {
      return this.drivesService.getInstructorDrivesFromActiveOrganisation(this.usersService.getActiveUser().value.id).pipe(tap(data => {}));
    }
    return this.drivesService.getDrivesFromActiveOrganisation().pipe(tap(data => {}));
  }

  initCategories() {
    this.drivesService.getCategoriesFromActiveOrganisation().subscribe((categories) => {
      this.categories = this.drivesService.getCategoriesFromResponse(categories);
      this.onLoaded();
    });
  }

  initTable() {
    const headers: string[] = [
      'Instruktor',
      'Kursant',
      'Kategoria',
      'Data rozpoczęcia',
      'Data zakończenia',
      'Zatwierdzona',
      'Akcje'
    ];
    const filters: string[] = [
      'Instruktor',
      'Kursant',
      'Kategoria',
      'Zatwierdzona'
    ];
    const rows: string[][] = [];
    const elementButtons: TableButton[][] = [];
    let rowIndex = 0;
    for (const drive of this.drives) {
      const instructor = this.instructorUsers.find(x => x.id === drive.instructorId);
      const student = this.studentUsers.find(x => x.id === drive.studentId);
      rows.push([]);
      elementButtons.push([]);
      rows[rowIndex].push(instructor.name + ' ' + instructor.surname);
      rows[rowIndex].push(student.name + ' ' + student.surname);
      rows[rowIndex].push(this.drivesService.getCategoryName(drive.categoryId, this.categories).name);
      rows[rowIndex].push(drive.startDate.toLocaleString());
      rows[rowIndex].push(drive.endDate.toLocaleString());
      rows[rowIndex].push(drive.isApproved ? 'Tak' : 'Nie');
      elementButtons[rowIndex].push(new TableButton('edit', drive.id, '', this.driveEdit.bind(this)));
      rowIndex = rowIndex + 1;
    }
    this.drivesTable = new ExtendedTable(headers, rows, filters, elementButtons);
  }

  initCalendarOptions() {
    this.calendarOptions = {
      plugins: [timeGridPlugin, interactionPlugin],
      eventClick: this.eventClick.bind(this),
      dateClick: this.dateClick.bind(this),
      titleFormat: {
        year: 'numeric',
        month: 'long',
        day: '2-digit'
      },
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
        daysOfWeek: [1, 2, 3, 4, 5, 6, 7],
        startTime: '00:00',
        endTime: '24:00',
      },
      events: []
    };
  }

  eventClick(info) {
    this.driveEdit(info.event.id);
  }

  dateClick(info) {}

  initCalendar() {
    const calendarEvents = this.drivesService.getDrivesAsCalendarEvents(this.drives);
    this.calendarOptions.events = calendarEvents;
    // TODO
    // this.calendarOptions = this.calendarService.getCalendarOptionsForHours(this.calendarOptions, this.selectedInstructor.workingHours);
    this.calendarOptions = this.calendarService.getCalendarOptionsForHours(this.calendarOptions, this.instructorFakeWorkingHours);
  }

  private driveEdit(driveId) {
    this.router.navigate(['/' + APP_ROUTES.editDrive + `/${driveId}`]);
  }

  private onLoaded() {
    this.componentsLoaded += 1;
    if (this.componentsLoaded === this.componentsToLoad) {
      this.initTable();
      if (this.isUserInstructor) {
          this.initCalendar();
      }
    }
  }
}
