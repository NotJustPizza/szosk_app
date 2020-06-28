import {AfterViewInit, Component, OnInit, ViewChild} from '@angular/core';
import { APP_ROUTES, STAFF_PERMISSIONS } from 'src/app/main/routes-config/routes-config';
import {FormBuilder} from '@angular/forms';
import { AlertService } from 'src/app/shared/services/alert.service';
import { Router, ActivatedRoute } from '@angular/router';
import { BaseAddPage } from 'src/app/shared/components/add-page/base-add-page';
import {User} from '../../../../../shared/models/users/user-model';
import {autoCloseOptions} from '../../../../../shared/models/alert/alert-options';
import {HttpErrorResponse} from '@angular/common/http';
import {ApiResponseHandlingService} from '../../../../../shared/services/api-response-handling.service';
import {UsersService} from '../../../../../shared/services/users/users.service';
import {Drive} from '../../../../../shared/models/drives/drive';
import {DrivesService} from "../../../../../shared/services/drives/drives.service";
import {tap} from "rxjs/operators";
import {Category} from "../../../../../shared/models/categories/category";
import {CalendarService} from "../../../../../shared/services/calendar-service";

@Component({
  selector: 'app-add-edit-drive',
  templateUrl: 'add-edit-drive.component.html',
  styleUrls: ['add-edit-drive.component.scss']
})

export class AddEditDriveComponent extends BaseAddPage implements OnInit {
  private editedDrive: Drive;
  private driveStudentUser: User;
  private driveInstructorUser: User;
  categories: Category[] = [];
  private componentsToCreate = 0;
  private componentsCreated = 0;
  private componentsToUpdate = 0;
  private componentsUpdated = 0;

  public invalidCredentials = false;
  STAFF_PERMISSIONS = STAFF_PERMISSIONS;
  APP_ROUTES = APP_ROUTES;
  public responseErrorMessage = '';

  constructor(
    private formBuilder: FormBuilder,
    private alertService: AlertService,
    private usersService: UsersService,
    private drivesService: DrivesService,
    private calendarService: CalendarService,
    private apiResponseHandlingService: ApiResponseHandlingService,
    private router: Router,
    private route: ActivatedRoute
  ) {
    super();
  }

  ngOnInit() {
    const driveId = this.route.snapshot.paramMap.get('id');
    if (!driveId) {
      this.editedDrive = null;
      this.driveStudentUser = null;
      this.driveInstructorUser = null;
      this.categories = null;
    } else {
      this.editedDrive = new Drive(null, null, null, null, null,
        [], null, null, null, false, false);
      this.initDrive(driveId).subscribe(driveResponse => {
        this.editedDrive = this.drivesService.getDriveFromResponse(driveResponse);
        this.initStudentById(this.editedDrive.studentId);
        this.initInstructorById(this.editedDrive.instructorId);
      });
    }
    this.initCategories();
    this.initForm();
  }

  get formControls() {
    return this.addForm.controls;
  }

  private isEditPage() {
    return this.editedDrive;
  }

  private initDrive(driveId) {
    return this.drivesService.getDriveById(driveId).pipe(tap(data => {}));
  }

  initStudentById(studentId) {
    return this.usersService.getUserByUserId(studentId).pipe(tap(data => {})).subscribe(userResponse => {
            const user = this.usersService.getUserFromResponse(userResponse);
            this.driveStudentUser = user;
            this.populateControls();
          });
  }

  initInstructorById(instructorId) {
    return this.usersService.getUserByUserId(instructorId).pipe(tap(data => {})).subscribe(userResponse => {
            const user = this.usersService.getUserFromResponse(userResponse);
            this.driveInstructorUser = user;
            this.populateControls();
          });
  }

  initCategories() {
    this.drivesService.getCategoriesFromActiveOrganisation().subscribe((categories) => {
      this.categories = this.drivesService.getCategoriesFromResponse(categories);
      this.populateControls();
    });
  }

  protected initForm() {
    this.addForm = this.formBuilder.group({
      instructor: [''],
      student: [''],
      startDate: [''],
      endDate: [''],
      category: [''],
      isApproved: [false],
      isFinalized: [false],
    });
  }

  private populateControls() {
    if (this.driveInstructorUser) {
      this.formControls['instructor'].setValue(this.driveInstructorUser.name + ' ' + this.driveInstructorUser.surname);
      this.formControls['instructor'].disable();
    }
    if (this.driveStudentUser) {
      this.formControls['student'].setValue(this.driveStudentUser.name + ' ' + this.driveStudentUser.surname);
      this.formControls['student'].disable();
    }
    if (this.editedDrive) {
      this.formControls['startDate'].setValue(this.calendarService.localDateToISOString(this.editedDrive.startDate));
      this.formControls['endDate'].setValue(this.calendarService.localDateToISOString(this.editedDrive.endDate));
      this.formControls['isApproved'].setValue(this.editedDrive.isApproved);
      this.formControls['isFinalized'].setValue(this.editedDrive.isFinalized);
      if (this.categories) {
        this.formControls['category'].setValue(this.drivesService.getCategoryName(this.editedDrive.categoryId,
        this.categories).name);
      this.formControls['category'].disable();
      }
    }
  }

  private updateEditedInstance() {
    this.editedDrive = new Drive(
      this.editedDrive.id,
      this.editedDrive.organisationId,
      this.editedDrive.instructorId,
      this.editedDrive.studentId,
      this.editedDrive.vehicleId,
      this.editedDrive.trailersIds,
      this.editedDrive.categoryId,
      this.calendarService.ISOtoLocalDate(this.formControls['startDate'].value),
      this.calendarService.ISOtoLocalDate(this.formControls['endDate'].value),
      this.formControls['isApproved'].value,
      this.formControls['isFinalized'].value,
    );
  }

  showErrorMessage(fields) {
    this.responseErrorMessage = this.apiResponseHandlingService.getErrorMessage(fields);
  }

  private onError(error: HttpErrorResponse) {
    console.log(error);
    this.loading = false;
    this.invalidCredentials = true;
    this.showErrorMessage(error.error);
  }

  private onCreated(response, createdUser) {
    if (response instanceof HttpErrorResponse) {
      this.onError(response);
    } else {
      this.componentsCreated += 1;
      if (this.componentsCreated === this.componentsToCreate) {
        this.onCreateSuccess(createdUser);
      }
    }
  }

  private onUpdated(response) {
    if (response instanceof HttpErrorResponse) {
      this.onError(response);
    } else {
      this.componentsUpdated += 1;
      if (this.componentsUpdated === this.componentsToUpdate) {
        this.onUpdateSuccess();
      }
    }
  }

  private onCreateSuccess(responseUser: User) {
    this.alertService.success(`Stworzono jazdę`, autoCloseOptions);
    this.router.navigate(['/' + APP_ROUTES.drives]);
  }

  private onUpdateSuccess() {
    this.alertService.success(`Edytowano jazdę`, autoCloseOptions);
    this.router.navigate(['/' + APP_ROUTES.drives]);
  }

  private createCompleteDrive() {
    // this.componentsToCreate = x;
  }

  private updateDrive() {
    this.drivesService.updateDrive(this.editedDrive).subscribe(response => {
      this.onUpdated(response);
    }, (error: HttpErrorResponse) => {
      this.onUpdated(error);
    });
  }

  private updateCompleteDrive() {
    this.componentsToUpdate = 1;
    this.updateEditedInstance();
    this.updateDrive();
  }

  public areDatesCorrect() {
    const startDate = new Date(this.formControls['startDate'].value);
    const endDate = new Date(this.formControls['endDate'].value);
    if (startDate < endDate) {
      const differenceInHours = (endDate.getTime() - startDate.getTime()) / (1000 * 3600);
      if (differenceInHours >= this.drivesService.minDriveDuration &&
        differenceInHours <= this.drivesService.maxDriveDuration) {
      return true;
      }
    }
    return false;
  }

  public onSubmit() {
    this.submit = true;
    this.addForm.markAllAsTouched();

    if (this.addForm.invalid || !this.areDatesCorrect()) {
      return;
    }

    this.loading = true;
    this.invalidCredentials = false;

    if (this.isEditPage()) {
      this.updateCompleteDrive();
    } else {
      this.createCompleteDrive();
    }
  }
}
