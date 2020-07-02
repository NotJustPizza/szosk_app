import {Component, OnInit} from '@angular/core';
import interactionPlugin from '@fullcalendar/interaction';
import timeGridPlugin from '@fullcalendar/timegrid';
import {ExtendedTable} from 'src/app/shared/models/table/extended-table';
import {TableButton} from 'src/app/shared/models/table/table-button';
import {AlertService} from 'src/app/shared/services/alert.service';
import {autoCloseOptions} from 'src/app/shared/models/alert/alert-options';
import {DriveRequestPreviewComponent} from './drive-request-preview/drive-request-preview.component';
import {NgbModal} from '@ng-bootstrap/ng-bootstrap';
import {AuthService} from 'src/app/auth/services/auth.service';
import {CalendarService} from 'src/app/shared/services/calendar-service';
import {Employee} from '../../../../../shared/models/users/employee';
import {UsersService} from '../../../../../shared/services/users/users.service';
import {DrivesService} from '../../../../../shared/services/drives/drives.service';
import {tap} from 'rxjs/operators';
import {Category} from '../../../../../shared/models/categories/category';
import {Drive} from '../../../../../shared/models/drives/drive';
import {LectureGroup} from '../../../../../shared/models/drives/lecture.group';
import {UserOrganisation} from '../../../../../shared/models/users/user-organisation-model';

@Component({
  selector: 'app-drive-list',
  templateUrl: './drive-list.component.html',
  styleUrls: ['./drive-list.component.scss'],
})
export class DriveListComponent implements OnInit {
  instructorsTable: ExtendedTable;
  calendarOptions;
  studentUserOrganisation: UserOrganisation;
  studentLectureGroups: LectureGroup[];
  studentCategories = [];
  categories: Category[] = [];
  instructors: Employee[] = [];
  selectedInstructor: Employee;
  selectedInstructorId = '';
  newDrive: Drive;
  private componentsToLoad = 6;
  private componentsLoaded = 0;

  constructor(
    private drivesService: DrivesService,
    private authService: AuthService,
    private usersService: UsersService,
    private alertService: AlertService,
    private calendarService: CalendarService,
    private modalService: NgbModal) {}

  ngOnInit() {
    this.initInstructors().subscribe(employees => {
      for (const employee of employees) {
        const currentUser = this.usersService.getUserFromResponse(employee);
        const currentEmployee = new Employee(
          currentUser,
          null,
          null,
          null,
          null
        );
        this.instructors.push(currentEmployee);
      }
      this.onLoaded();
      this.initCategories();
      this.initInstructorProfiles();
      this.initInstructorsUserOrganisations();
      this.initStudentUserOrganisation();
      this.initStudentLectureGroups().subscribe(groups => {
        this.studentLectureGroups = this.drivesService.getLectureGroupsFromResponse(groups);
        this.studentCategories = this.drivesService.getStudentCategoriesFromGroups(this.studentLectureGroups);
        this.instructors = this.drivesService.getInstructorsWithCategories(this.instructors, this.studentCategories);
        this.onLoaded();
      });
    });
  }

  private onLoaded() {
    this.componentsLoaded += 1;
    if (this.componentsLoaded === this.componentsToLoad) {
      this.initCalendarOptions();
      this.initTable();
    }
  }

  initInstructorsUserOrganisations() {
    return this.usersService.getUserOrganisationsFromActiveOrganisation().subscribe((userOrganisations) => {
      for (const userOrganisation of this.usersService.getUserOrganisationsFromUserOrganisationsResponse(userOrganisations)) {
        if (this.instructors.some(x => x.user.id === userOrganisation.userId)) {
          this.instructors.find(x => x.user.id === userOrganisation.userId).userOrganisation = userOrganisation;
        }
      }
      this.onLoaded();
    });
  }

  initStudentUserOrganisation() {
    return this.usersService.getUserOrganisationFromActiveOrganisationByUserId(
      this.usersService.getActiveUser().value.id).subscribe((userOrganisation) => {
      this.studentUserOrganisation = this.usersService.getUserOrganisationFromUserOrganisationsResponse(userOrganisation);
      this.onLoaded();
    });
  }

  initStudentLectureGroups() {
    return this.drivesService.getActiveUserLectureGroupsFromActiveOrganisation().pipe(tap(data => {}));
  }

  initInstructors() {
    return this.drivesService.getInstructors().pipe(tap(data => {}));
  }

  initInstructorProfiles() {
    this.drivesService.getInstructorProfiles().subscribe((profiles) => {
      for (const profile of profiles) {
        const currentProfile = this.usersService.getInstructorProfileFromResponse(profile);
        this.instructors.find(employee => employee.user.id === currentProfile.userId).instructorProfile = currentProfile;
      }
      this.onLoaded();
    });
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
      rows[rowIndex].push(instructor.user.name + ' ' + instructor.user.surname);
      rows[rowIndex].push(this.drivesService.getCategoriesNamesByIds(instructor.instructorProfile.categories, this.categories));
      rows[rowIndex].push(this.calendarService.workingHoursAsString(instructor.userOrganisation.workingHours));
      elementButtons[rowIndex].push(new TableButton('select', instructor.user.id, '', this.instructorChoosen.bind(this)));
      rowIndex = rowIndex + 1;
    }
    this.instructorsTable = new ExtendedTable(headers, rows, filters, elementButtons);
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

  initCalendar() {
    this.drivesService.getInstructorDrivesFromActiveOrganisation(this.selectedInstructor.user.id).subscribe((drivesResponse) => {
    const drives = this.drivesService.getDrivesFromResponse(drivesResponse);
    const calendarEvents = this.drivesService.getDrivesAsCalendarEvents(drives);
    for (const drive of drives.filter(d => d.studentId === this.usersService.getActiveUser().value.id)) {
      const editedEvent = calendarEvents.find(event => event.id === drive.id);
      if (drive.isFinalized) {
        editedEvent.title = '[Zrealizowane][Twój] Termin zarezerwowany';
        editedEvent.color = '#8bc34a';
      } else {
        editedEvent.title = drive.isApproved ? '[Twój] Termin zarezerwowany' : '[Twój] Termin oczekujący';
        editedEvent.color = drive.isApproved ? '#c4f1ff' : '#00adff';
      }
      calendarEvents.find(event => event.id === drive.id)[0] = editedEvent;
    }
    this.calendarOptions.events = calendarEvents;
    this.calendarOptions = this.calendarService.getCalendarOptionsForHours(this.calendarOptions,
      this.selectedInstructor.userOrganisation.workingHours);
    });
  }

  isStudentHoursLimitExceeded() {
    const userOrganisation = this.studentUserOrganisation;
    if (userOrganisation) {
      return userOrganisation.driveHoursLimit <= userOrganisation.driveHours;
    }
    return false;
  }

  instructorChoosen(instructorId, event) {
    this.selectedInstructor = this.instructors.find(x => x.user.id === instructorId);
    if (this.selectedInstructor.user.id !== this.selectedInstructorId) {
      this.selectedInstructorId = this.selectedInstructor.user.id;
      this.initCalendar();
    }
  }

  eventClick(event) {
    this.alertService.warn('Ten termin został już zarezerwowany', autoCloseOptions);
  }

  driveCreated(drive: Drive) {
    this.initCalendar();
    this.initStudentUserOrganisation();
  }

  openModal(drive: Drive) {
    const modalRef = this.modalService.open(DriveRequestPreviewComponent);
    modalRef.componentInstance.drive = drive;
    modalRef.componentInstance.instructor = this.selectedInstructor;
    modalRef.componentInstance.allCategories = this.categories;
    modalRef.componentInstance.categories = this.drivesService.getInstructorPossibleCategories(this.selectedInstructor,
      this.studentCategories);
    modalRef.componentInstance.durations = this.drivesService
      .getSingleDrivePossibleDurationForUserOrganisation(this.studentUserOrganisation);
    modalRef.componentInstance.result.subscribe((createdDrive: Drive) => {
      this.driveCreated(createdDrive);
    });
  }

  dateClick(info) {
    if (!this.isStudentHoursLimitExceeded()) {
      const drive = this.drivesService.createDriveModelMinDurationInstanceForActiveOrganisation(
        this.selectedInstructor.user.id,
        this.studentUserOrganisation,
        new Date(info.dateStr)
      );
      if (drive && this.drivesService.canCreateDriveEvent(drive, this.calendarOptions.events,
        this.selectedInstructor.userOrganisation.workingHours)) {
        this.openModal(drive);
      } else {
        this.alertService.warn('Nie możesz zarezerwować tego terminu', autoCloseOptions);
      }
    } else {
        this.alertService.warn('Osiągnięto dopuszczalny limit godzin jazd', autoCloseOptions);
    }
  }
}
