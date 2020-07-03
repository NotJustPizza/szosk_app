import {AfterViewInit, Component, OnInit, ViewChild} from '@angular/core';
import { APP_ROUTES, STAFF_PERMISSIONS } from 'src/app/main/routes-config/routes-config';
import {FormBuilder} from '@angular/forms';
import { AlertService } from 'src/app/shared/services/alert.service';
import { Router, ActivatedRoute } from '@angular/router';
import { BaseAddPage } from 'src/app/shared/components/add-page/base-add-page';
import { Employee } from '../../../../../shared/models/users/employee';
import {UserRegisterComponent} from '../../../../../shared/components/register/components/user-register/user-register.component';
import {User} from '../../../../../shared/models/users/user-model';
import {autoCloseOptions} from '../../../../../shared/models/alert/alert-options';
import {HttpErrorResponse} from '@angular/common/http';
import {ApiResponseHandlingService} from '../../../../../shared/services/api-response-handling.service';
import {UsersService} from '../../../../../shared/services/users/users.service';
import {UserLocationComponent} from '../../../../../shared/components/register/components/user-location/user-location.component';
import {UserLocation} from '../../../../../shared/models/users/user-locations';
import {EmployeesService} from '../../services/employees.service';
import {EmployeeRegisterComponent} from '../../../../../shared/components/register/components/employee-register/employee-register.component';
import {EmployeeProfile} from '../../../../../shared/models/users/employee-profile';
import {tap} from 'rxjs/operators';
import {InstructorProfile} from '../../../../../shared/models/users/instructor-profile';
import {WorkingHoursComponent} from '../../../../../shared/components/register/components/working-hours/working-hours.component';
import {WorkingHours} from '../../../../../shared/models/users/working-hours';

@Component({
  selector: 'app-add-edit-employee',
  templateUrl: 'add-edit-employee.component.html',
  styleUrls: ['add-edit-employee.component.scss']
})

export class AddEditEmployeeComponent extends BaseAddPage implements OnInit, AfterViewInit {
  private editedEmployee: Employee;
  private componentsToCreate = 0;
  private componentsCreated = 0;
  private componentsToUpdate = 0;
  private componentsUpdated = 0;
  private includeAddress = false;
  private includeWorkingHours = false;
  public invalidCredentials = false;
  private workingHoursFormName = 'employee';
  public STAFF_PERMISSIONS = STAFF_PERMISSIONS;
  public responseErrorMessage = '';

  constructor(
    private formBuilder: FormBuilder,
    private alertService: AlertService,
    private usersService: UsersService,
    private employeeService: EmployeesService,
    private apiResponseHandlingService: ApiResponseHandlingService,
    private router: Router,
    private route: ActivatedRoute
  ) {
    super();
  }

  @ViewChild(UserRegisterComponent) private userForm: UserRegisterComponent;
  @ViewChild(WorkingHoursComponent) private workingHoursForm: WorkingHoursComponent;
  @ViewChild(EmployeeRegisterComponent) private employeeForm: EmployeeRegisterComponent;
  @ViewChild(UserLocationComponent) private locationForm: UserLocationComponent;

  ngOnInit() {
    this.initForm();
    const EmployeeId = this.route.snapshot.paramMap.get('id');
    if (!EmployeeId) {
      this.editedEmployee = null;
    } else {
      this.editedEmployee = new Employee(null, null, null, null, null);
      this.getEmployee(EmployeeId);
      this.getUserOrganisation(EmployeeId);
      this.getEmployeeLocation(EmployeeId);
      this.getEmployeeProfile(EmployeeId);
      this.getInstructorProfile(EmployeeId);
    }
  }

  ngAfterViewInit() {
    setTimeout(() => {
      this.employeeForm.formControls['organisation'].disable();
      this.employeeForm.formControls['organisation'].setValue(this.usersService.getActiveOrganisation());
      this.employeeForm.onOrganisationChange(this.usersService.getActiveOrganisation());
    });
  }

  private getEmployee(employeeId) {
    this.usersService.getUserByUserId(employeeId).subscribe((employee) => {
      const user = this.usersService.getUserFromResponse(employee);
      this.editedEmployee.user = user;
      this.populateControls();
    });
  }

  private getUserOrganisation(employeeId) {
    this.usersService.getUserOrganisationFromActiveOrganisationByUserId(employeeId).subscribe((userOrganisationResponse) => {
      const userOrganisation = this.usersService.getUserOrganisationFromUserOrganisationsResponse(userOrganisationResponse);
      this.editedEmployee.userOrganisation = userOrganisation;
      if (userOrganisation.workingHours.length > 0) {
        this.includeWorkingHours = true;
      }
      this.populateControls();
    });
  }

  getEmployeeLocation(EmployeeId) {
    this.usersService.getUserLocationsByUserId(EmployeeId).subscribe((locations) => {
      const location = this.usersService.getUserPrimaryLocationFromResponse(locations);
      this.editedEmployee.location = location;
      if (location) {
        this.includeAddress = true;
      }
      this.populateControls();
    });
  }

  getEmployeeProfile(EmployeeId) {
    this.employeeService.getEmployeeProfile(EmployeeId).subscribe((profile) => {
      const p = this.usersService.getEmployeeProfileFromResponse(profile);
      this.editedEmployee.profile = p;
      this.populateControls();
    });
  }

  getInstructorProfile(EmployeeId) {
    this.employeeService.getInstructorProfile(EmployeeId).subscribe((instructorProfile) => {
      const iP = this.usersService.getInstructorProfileFromResponse(instructorProfile);
      this.editedEmployee.instructorProfile = iP;
      this.populateControls();
    }, (error: HttpErrorResponse) => {
      this.editedEmployee.instructorProfile = null;
      this.populateControls();
    });
  }

  public getEmployeeWorkingHours() {
    return this.includeWorkingHours ? this.workingHoursForm.getWorkingHours() : [];
  }

  public initEmployeeWorkingHours(workingHours: WorkingHours[]) {
    this.workingHoursForm.initWorkingHours(workingHours);
  }

  private isEditPage() {
    return this.editedEmployee;
  }

  private includeInstructorProfile() {
    return this.employeeForm.instructorCheckbox;
  }

  protected initForm() {
    this.addForm = this.formBuilder.group({
      includeAddressCheckbox: [this.includeAddress],
      includeWorkingHoursCheckbox: [this.includeWorkingHours],
    });
  }

  private populateControls() {
    if (this.isEditPage() && this.editedEmployee.instructorProfile) {
      this.employeeForm.disableInstructorCheckbox();
    }
    if (this.editedEmployee.user) {
      this.userForm.formControls['name'].setValue(this.editedEmployee.user.name);
      this.userForm.formControls['surname'].setValue(this.editedEmployee.user.surname);
      this.userForm.formControls['pesel'].setValue(this.editedEmployee.user.pesel);
      this.userForm.formControls['email'].setValue(this.editedEmployee.user.email);
      this.userForm.formControls['phone'].setValue(this.editedEmployee.user.phone);
    }
    if (this.editedEmployee.profile) {
      this.employeeForm.formControls['position'].setValue(this.editedEmployee.profile.position);
    }
    if (this.editedEmployee.instructorProfile) {
      this.employeeForm.instructorCheckbox = true;
      this.employeeForm.formControls['instructorNumber'].setValue(this.editedEmployee.instructorProfile.irn);
      this.employeeForm.formControls['instructorCategories'].setValue(this.editedEmployee.instructorProfile.categories);
    }
    if (this.includeAddress && this.locationForm && this.editedEmployee.location) {
      this.locationForm.formControls['addressStreet'].setValue(this.editedEmployee.location.address1);
      this.locationForm.formControls['addressNumber'].setValue(this.editedEmployee.location.address2);
      this.locationForm.formControls['addressCity'].setValue(this.editedEmployee.location.city);
      this.locationForm.formControls['addressCode'].setValue(this.editedEmployee.location.zipCode);
      this.locationForm.formControls['addressVoivodeship'].setValue(this.editedEmployee.location.voivodeship);
    }
    if (this.includeWorkingHours && this.workingHoursForm && this.editedEmployee.userOrganisation) {
      this.initEmployeeWorkingHours(this.editedEmployee.userOrganisation.workingHours);
    }
  }

  private updateEditedInstance() {
    this.editedEmployee.user = new User(
      this.editedEmployee.user.id,
      this.userForm.formControls['pesel'].value,
      this.userForm.formControls['name'].value,
      this.userForm.formControls['surname'].value,
      this.userForm.formControls['email'].value,
      this.userForm.formControls['phone'].value,
      this.editedEmployee.user.isActive,
      this.editedEmployee.user.employeeProfile,
      this.editedEmployee.user.employeeProfile,
      this.editedEmployee.user.instructorProfile
    );
    this.editedEmployee.profile = new EmployeeProfile(
      this.editedEmployee.profile.userId,
      this.employeeForm.formControls['position'].value,
    );
    this.editedEmployee.userOrganisation.workingHours = this.getEmployeeWorkingHours();
    if (this.includeInstructorProfile()) {
      this.editedEmployee.instructorProfile = new InstructorProfile(
        this.editedEmployee.instructorProfile?.userId || null,
        this.employeeForm.formControls['instructorNumber'].value,
        this.employeeForm.formControls['instructorCategories'].value
      );
    } else {
      this.editedEmployee.instructorProfile = null;
    }
    if (this.includeAddress) {
      this.editedEmployee.location = new UserLocation(
        this.editedEmployee.location?.id || null,
        this.locationForm.formControls['addressStreet'].value,
        this.locationForm.formControls['addressNumber'].value,
        this.locationForm.formControls['addressCode'].value,
        this.locationForm.formControls['addressVoivodeship'].value,
        this.locationForm.formControls['addressCity'].value,
        'PL',
        true,
        this.editedEmployee.user.id,
        null
      );
    } else {
      this.editedEmployee.location = null;
    }
  }

  showErrorMessage(fields) {
    this.responseErrorMessage += this.apiResponseHandlingService.getErrorMessage(fields);
  }

  private onError(error: HttpErrorResponse) {
    this.loading = false;
    this.invalidCredentials = true;
    this.showErrorMessage(error.error);
  }

  private createUserLocation(responseUser: User) {
    const location = new UserLocation(
      null,
      this.locationForm.formControls['addressStreet'].value,
      this.locationForm.formControls['addressNumber'].value,
      this.locationForm.formControls['addressCode'].value,
      this.locationForm.formControls['addressVoivodeship'].value,
      this.locationForm.formControls['addressCity'].value,
      'PL',
      true,
      responseUser.id,
      null
    );
    return this.usersService.createUserLocation(location).pipe(tap(data => {}));
  }

  private createProfile(responseUser: User) {
    const profile = new EmployeeProfile(
      responseUser.id,
      this.employeeForm.formControls['position'].value
    );
    return this.usersService.createEmployeeProfile(profile).pipe(tap(data => {}));
  }

  private createInstructorProfile(responseUser: User) {
    const profile = new InstructorProfile(
      responseUser.id,
      this.employeeForm.formControls['instructorNumber'].value,
      this.employeeForm.formControls['instructorCategories'].value
    );
    return this.usersService.createInstructorProfile(profile).pipe(tap(data => {}));
  }

  private createUserOrganisation(responseUser: User) {
    this.usersService.createUserOrganisationForActiveOrganisation(responseUser.id,
      this.getEmployeeWorkingHours()).subscribe(userOrganisationCreateResponse => {
      this.onCreated(userOrganisationCreateResponse, responseUser);
    }, (error: HttpErrorResponse) => {
      this.onCreated(error, responseUser);
    });
  }

  private createUser() {
    const user = new User(
      null,
      this.userForm.formControls['pesel'].value,
      this.userForm.formControls['name'].value,
      this.userForm.formControls['surname'].value,
      this.userForm.formControls['email'].value,
      this.userForm.formControls['phone'].value,
      true,
      null,
      null,
      null
    );
    return this.usersService.createUser(user).pipe(tap(data => {}));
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

  private updateUserLocation() {
    if (!this.editedEmployee.location.id) {
      this.createUserLocation(this.editedEmployee.user).subscribe(locationCreateResponse => {
        this.onUpdated(locationCreateResponse);
      }, (error: HttpErrorResponse) => {
        this.onUpdated(error);
      });
    } else {
      this.usersService.updateUserLocation(this.editedEmployee.location).subscribe(locationUpdateResponse => {
        this.onUpdated(locationUpdateResponse);
      }, (error: HttpErrorResponse) => {
        this.onUpdated(error);
      });
    }
  }

  private updateInstructorProfile() {
    if (!this.editedEmployee.instructorProfile.userId) {
      this.createInstructorProfile(this.editedEmployee.user).subscribe(instructorProfileCreateResponse => {
        this.onUpdated(instructorProfileCreateResponse);
      }, (error: HttpErrorResponse) => {
        this.onUpdated(error);
      });
    } else {
      this.usersService.updateInstructorProfile(this.editedEmployee.instructorProfile).subscribe(profileUpdateResponse => {
        this.onUpdated(profileUpdateResponse);
      }, (error: HttpErrorResponse) => {
        this.onUpdated(error);
      });
    }
  }

  private updateEmployeeProfile() {
    return this.usersService.updateEmployeeProfile(this.editedEmployee.profile).pipe(tap(data => {}));
  }

  private updateUser() {
    this.usersService.updateUser(this.editedEmployee.user).subscribe(response => {
      this.onUpdated(response);
    }, (error: HttpErrorResponse) => {
      this.onUpdated(error);
    });
  }

  private updateUserOrganisation() {
    this.usersService.updateUserOrganisation(this.editedEmployee.userOrganisation).subscribe(response => {
      this.onUpdated(response);
    }, (error: HttpErrorResponse) => {
      this.onUpdated(error);
    });
  }

  private onCreateSuccess(responseUser: User) {
    this.alertService.success(`Stworzono konto ${responseUser.name} ${responseUser.surname}`, autoCloseOptions);
    this.router.navigate(['/' + APP_ROUTES.employees]);
  }

  private onUpdateSuccess() {
    this.alertService.success(`Edytowano konto ${this.editedEmployee.user.name} ${this.editedEmployee.user.surname}`,
      autoCloseOptions);
    this.router.navigate(['/' + APP_ROUTES.employees]);
  }

  private createCompleteUser() {
    this.componentsToCreate = 3;
    this.createUser().subscribe(response => {
      const responseUser = this.usersService.getUserFromResponse(response);
      this.createUserOrganisation(responseUser);
      this.createProfile(responseUser).subscribe(profileCreateResponse => {
        if (this.includeInstructorProfile()) {
          this.componentsToCreate += 1;
          this.createInstructorProfile(responseUser).subscribe(instructorProfileCreateResponse => {
            this.onCreated(instructorProfileCreateResponse, responseUser);
          }, (error: HttpErrorResponse) => {
            this.onCreated(error, responseUser);
          });
        }
          this.onCreated(profileCreateResponse, responseUser);
        }, (error: HttpErrorResponse) => {
          this.onCreated(error, responseUser);
        });
      if (this.includeAddress) {
        this.componentsToCreate += 1;
        this.createUserLocation(responseUser).subscribe(locationCreateResponse => {
          this.onCreated(locationCreateResponse, responseUser);
        }, (error: HttpErrorResponse) => {
          this.onCreated(error, responseUser);
        });
      }
      this.onCreated(response, responseUser);
    }, (error: HttpErrorResponse) => {
      this.onCreated(error, null);
    });
  }

  private updateCompleteUser() {
    this.componentsToUpdate = 3;
    this.updateEditedInstance();

    if (this.includeAddress) {
      this.componentsToUpdate += 1;
      this.updateUserLocation();
    }
    this.updateUser();
    this.updateUserOrganisation();
    this.updateEmployeeProfile().subscribe(employeeProfileUpdatedResponse => {
      if (this.includeInstructorProfile()) {
        this.componentsToUpdate += 1;
        this.updateInstructorProfile();
      }
      this.onUpdated(employeeProfileUpdatedResponse);

    }, (error: HttpErrorResponse) => {
      this.onUpdated(error);
    });
  }

  public onSubmit() {
    this.responseErrorMessage = '';
    this.submit = true;
    this.addForm.markAllAsTouched();

    this.userForm.preSubmit();
    this.employeeForm.preSubmit();
    if (this.includeAddress) {
      this.locationForm.preSubmit();
    }
    if (this.includeWorkingHours) {
      this.workingHoursForm.preSubmit();
    }

    if (this.addForm.invalid || !this.userForm.canSubmit() || !this.employeeForm.canSubmit() ||
       (this.includeWorkingHours && !this.workingHoursForm.canSubmit()) ||
       (this.includeAddress && !this.locationForm.canSubmit())) {
      return;
    }

    this.loading = true;
    this.invalidCredentials = false;

    if (this.isEditPage()) {
      this.componentsUpdated = 0;
      this.updateCompleteUser();
    } else {
      this.componentsCreated = 0;
      this.createCompleteUser();
    }
  }
}
