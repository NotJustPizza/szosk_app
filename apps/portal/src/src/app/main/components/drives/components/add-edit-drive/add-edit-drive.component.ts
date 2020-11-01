import {Component, OnInit, ViewChild} from '@angular/core';
import { APP_ROUTES, STAFF_PERMISSIONS } from 'src/app/main/routes-config/routes-config';
import {FormBuilder, Validators} from '@angular/forms';
import { AlertService } from 'src/app/shared/services/alert.service';
import { Router, ActivatedRoute } from '@angular/router';
import { BaseAddPage } from 'src/app/shared/components/add-page/base-add-page';
import {User} from '../../../../../shared/models/users/user-model';
import {autoCloseOptions} from '../../../../../shared/models/alert/alert-options';
import {HttpErrorResponse} from '@angular/common/http';
import {ApiResponseHandlingService} from '../../../../../shared/services/api-response-handling.service';
import {UsersService} from '../../../../../shared/services/users/users.service';
import {Drive} from '../../../../../shared/models/drives/drive';
import {DrivesService} from '../../../../../shared/services/drives/drives.service';
import {Category} from '../../../../../shared/models/categories/category';
import {CalendarService} from '../../../../../shared/services/calendar-service';
import {forkJoin} from 'rxjs';
import {LocationsService} from "../../../../../shared/services/locations/locations.service";
import {UserLocationComponent} from "../../../../../shared/components/register/components/user-location/user-location.component";
import {VehiclesService} from "../../../../../shared/services/vehicles/vehicles.service";
import {Vehicle} from "../../../../../shared/models/vehicles/vehicle";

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
  vehicles: Vehicle[] = [];
  public startLocations = [];
  public customStartLocation = false;
  public customEndLocation = false;
  public endLocations;
  private componentsToCreate = 0;
  private componentsCreated = 0;
  private componentsToUpdate = 0;
  private componentsUpdated = 0;

  private customStartDriveLocationFormName = 'customStartDriveLocation';
  private customEndDriveLocationFormName = 'customEndDriveLocation';

  @ViewChild('customStartDriveLocationForm') private customStartDriveLocationForm: UserLocationComponent;
  @ViewChild('customEndDriveLocationForm') private customEndDriveLocationForm: UserLocationComponent;

  public invalidCredentials = false;
  STAFF_PERMISSIONS = STAFF_PERMISSIONS;
  APP_ROUTES = APP_ROUTES;
  public responseErrorMessage = '';

  constructor(
    private formBuilder: FormBuilder,
    private alertService: AlertService,
    private usersService: UsersService,
    private drivesService: DrivesService,
    private locationsService: LocationsService,
    private vehiclesService: VehiclesService,
    private calendarService: CalendarService,
    private apiResponseHandlingService: ApiResponseHandlingService,
    private router: Router,
    private route: ActivatedRoute
  ) {
    super();
  }

  ngOnInit() {
     forkJoin([
        this.usersService.getUsersFromActiveOrganisationWithFilters('has_student_profile=true'),
        this.locationsService.getActiveOrganisationPrimaryLocation(),
        ])
      .subscribe(([studentUsersData, organisationLocationData]) => {
        this.startLocations = [
          { id: 'organisation-location', location: organisationLocationData, locationName: 'Adres ośrodka' },
          { id: 'current-student-location', location: null, locationName: 'Adres kursanta' },
          { id: 'previous-student-location', location: null, locationName: 'Adres poprzedniego kursanta' },
          { id: 'other-location', location: null, locationName: 'Inny adres' },
        ];
        this.endLocations = [
          this.startLocations.find(x => x.id === 'organisation-location'),
          { id: 'current-student-location', location: null, locationName: 'Adres kursanta' },
          { id: 'previous-student-location', location: null, locationName: 'Adres poprzedniego kursanta' },
          { id: 'other-location', location: null, locationName: 'Inny adres' },
        ];
        this.startLocations = this.startLocations.map((i: any) => {
          i.name = `${i.locationName} ${this.locationsService.getLocationAsString(i.location)}`; return i; });
        this.endLocations = this.endLocations.map((i: any) => {
          i.name = `${i.locationName} ${this.locationsService.getLocationAsString(i.location)}`; return i; });
        const driveId = this.route.snapshot.paramMap.get('id');
        if (!driveId) {
          this.editedDrive = null;
          this.driveStudentUser = null;
          this.driveInstructorUser = null;
          this.categories = null;
        } else {
          forkJoin([
            this.drivesService.getDriveById(driveId),
            this.drivesService.getCategoriesFromActiveOrganisation()
            ]
          ).subscribe(([driveData, categoriesData]) => {
            this.editedDrive = this.drivesService.getDriveFromResponse(driveData);
            this.categories = categoriesData;
            this.vehicles = this.vehiclesService.getVehiclesFromActiveOrganisationByCategoryId(this.editedDrive.categoryId);
            forkJoin([
              this.usersService.getUserByUserId(this.editedDrive.studentId),
              this.usersService.getUserByUserId(this.editedDrive.instructorId),
              this.usersService.getUserPrimaryLocationByUserId(this.editedDrive.studentId),
              // this.vehiclesService.getVehiclesFromActiveOrganisationByCategoryId(this.editedDrive.categoryId)
            ]
            ).subscribe(([studentData, instructorData, currentStudentLocationData]) => {
              this.driveStudentUser = studentData;
              this.driveInstructorUser = instructorData;
              this.startLocations[1].location = currentStudentLocationData;
              this.endLocations[1].location = currentStudentLocationData;
              // this.vehicles = vehiclesData;
              this.populateControls();
            });
          });
        }
      });
    this.initForm();
  }

  get formControls() {
    return this.addForm.controls;
  }

  private isEditPage() {
    return this.editedDrive;
  }

  protected initForm() {
    this.addForm = this.formBuilder.group({
      instructor: [''],
      student: [''],
      startDate: [''],
      endDate: [''],
      category: [''],
      vehicle: [''],
      isApproved: [false],
      isFinalized: [false],
      startLocation: ['', Validators.required],
      endLocation: ['', Validators.required],
    });
  }

  private populateControls() {
      this.formControls['instructor'].setValue(this.driveInstructorUser.name + ' ' + this.driveInstructorUser.surname);
      this.formControls['student'].setValue(this.driveStudentUser.name + ' ' + this.driveStudentUser.surname);
      this.formControls['startDate'].setValue(this.calendarService.localDateToISOString(this.editedDrive.startDate));
      this.formControls['endDate'].setValue(this.calendarService.localDateToISOString(this.editedDrive.endDate));
      this.formControls['isApproved'].setValue(this.editedDrive.isApproved);
      this.formControls['isFinalized'].setValue(this.editedDrive.isFinalized);
      this.formControls['category'].setValue(this.drivesService.getCategoryName(this.editedDrive.categoryId,
        this.categories).name);

      this.formControls['instructor'].disable();
      this.formControls['student'].disable();
      this.formControls['category'].disable();
  }

  public onStartLocationChange(location) {
    const selectedLocation = this.formControls.startLocation.value;
    this.customStartLocation = selectedLocation === 'other-location' ? true : false;
  }

  public onEndLocationChange(location) {
    const selectedLocation = this.formControls.endLocation.value;
    this.customEndLocation = selectedLocation === 'other-location' ? true : false;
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
      this.customStartLocation ? this.customStartDriveLocationForm.getOrganisationLocation() :
        this.startLocations.find(x => x.id === this.formControls.startLocation.value).location,
      this.customEndLocation ? this.customEndDriveLocationForm.getOrganisationLocation() :
        this.endLocations.find(x => x.id === this.formControls.endLocation.value).location,
      this.formControls['isApproved'].value,
      this.formControls['isFinalized'].value,
    );
  }

  showErrorMessage(fields) {
    this.responseErrorMessage = this.apiResponseHandlingService.getErrorMessage(fields);
  }

  private onError(error: HttpErrorResponse) {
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
    this.router.navigate(['/' + APP_ROUTES.drives]);
    this.alertService.success(`Stworzono jazdę`, autoCloseOptions);
  }

  private onUpdateSuccess() {
    this.router.navigate(['/' + APP_ROUTES.drives]);
    this.alertService.success(`Edytowano jazdę`, autoCloseOptions);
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

    if (this.customStartLocation) {
      this.customStartDriveLocationForm.preSubmit();
    }
    if (this.customEndLocation) {
      this.customEndDriveLocationForm.preSubmit();
    }
    if (this.addForm.invalid || !this.areDatesCorrect() ||
      (this.customStartLocation && !this.customStartDriveLocationForm.canSubmit()) ||
      ( this.customEndLocation && !this.customEndDriveLocationForm.canSubmit())) {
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
