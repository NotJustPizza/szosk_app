import {AfterContentChecked, Component, OnInit, ViewChild} from '@angular/core';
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

@Component({
  selector: 'app-add-edit-employee',
  templateUrl: 'add-edit-employee.component.html',
  styleUrls: ['add-edit-employee.component.scss']
})

export class AddEditEmployeeComponent extends BaseAddPage implements OnInit, AfterContentChecked {
  private editedEmployee: Employee;
  private includeAddress = false;
  public invalidCredentials = false;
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
  @ViewChild(EmployeeRegisterComponent) private employeeForm: EmployeeRegisterComponent;
  @ViewChild(UserLocationComponent) private locationForm: UserLocationComponent;

  ngOnInit() {
    this.initForm();
    const EmployeeId = this.route.snapshot.paramMap.get('id');
    if (!EmployeeId) {
      this.editedEmployee = null;
    } else {
      this.getEmployee(EmployeeId);
    }
  }

  private getEmployeeLocation() {
    this.usersService.getUserLocationsByUserId(this.editedEmployee.user.id).subscribe((locations) => {
      const location = this.usersService.getUserPrimaryLocationFromResponse(locations);
      this.editedEmployee.location = location;
      this.populateControls();
    });
  }

  private getEmployeeProfile(profileId) {
    this.employeeService.getEmployeeProfile(profileId).subscribe((profile) => {
      const p = this.usersService.getEmployeeProfileFromResponse(profile);
      this.editedEmployee.profile = p;
      this.getEmployeeLocation();
    });
  }

  private getEmployee(employeeId) {
    this.usersService.getUserByUserId(employeeId).subscribe((employee) => {
      const user = this.usersService.getUserFromResponse(employee);
      const e = new Employee(
        user,
        null,
        null,
        null
      );
      this.editedEmployee = e;
      this.getEmployeeProfile(e.user.employeeProfile);
    });
  }

  private isEditPage() {
    return this.editedEmployee;
  }

  protected initForm() {
    this.addForm = this.formBuilder.group({
      includeAddressCheckbox: [this.includeAddress],
    });
  }

  public ngAfterContentChecked(): void {
    if (this.employeeForm) {
      this.employeeForm.formControls['organisation'].disable();
      // Why it doesn't work?
      this.employeeForm.formControls['instructorCheckboxControl'].disable();
    }
  }

  private populateControls() {
    this.userForm.formControls['name'].setValue(this.editedEmployee.user.name);
    this.userForm.formControls['surname'].setValue(this.editedEmployee.user.surname);
    this.userForm.formControls['pesel'].setValue(this.editedEmployee.user.pesel);
    this.userForm.formControls['email'].setValue(this.editedEmployee.user.email);
    this.userForm.formControls['phone'].setValue(this.editedEmployee.user.phone);
    this.employeeForm.formControls['position'].setValue(this.editedEmployee.profile.position);
    if (this.isEditPage()) {
      if (this.editedEmployee.location) {
        this.locationForm.formControls['addressStreet'].setValue(this.editedEmployee.location.address1);
        this.locationForm.formControls['addressNumber'].setValue(this.editedEmployee.location.address2);
        this.locationForm.formControls['addressCity'].setValue(this.editedEmployee.location.city);
        this.locationForm.formControls['addressCode'].setValue(this.editedEmployee.location.zipCode);
        this.locationForm.formControls['addressVoivodeship'].setValue(this.editedEmployee.location.voivodeship);
      } else {
        this.includeAddress = false;
      }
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
      this.editedEmployee.user.instructorProfile,
    );
    this.editedEmployee.profile = new EmployeeProfile(
      this.editedEmployee.profile.userId,
      this.employeeForm.formControls['position'].value,
    );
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
    this.responseErrorMessage = this.apiResponseHandlingService.getErrorMessage(fields);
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
    this.usersService.createUserLocation(location).subscribe(locationCreateResponse => {
        this.onCreateSuccess(responseUser);
      }, (error: HttpErrorResponse) => { this.onError(error); });
  }

  private createProfile(responseUser: User) {
    const profile = new EmployeeProfile(
      responseUser.id,
      this.employeeForm.formControls['position'].value
    );
    this.usersService.createEmployeeProfile(profile).subscribe(profileCreateResponse => {
        if (this.includeAddress) {
          this.createUserLocation(responseUser);
        } else {
          this.onCreateSuccess(responseUser);
        }
      }, (error: HttpErrorResponse) => { this.onError(error); });
  }

  private createUserOrganisation(responseUser: User) {
    this.usersService.createUserOrganisationForActiveOrganisation(responseUser.id).subscribe(userOrganisationCreateResponse => {
        this.createProfile(responseUser);
      }, (error: HttpErrorResponse) => { this.onError(error); });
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
      null,
    );
    this.usersService.createUser(user).subscribe(response => {
        const responseUser = this.usersService.getUserFromResponse(response);
        this.createUserOrganisation(responseUser);
      }, (error: HttpErrorResponse) => { this.onError(error); });
  }

  private updateUserLocation() {
    this.usersService.updateUserLocation(this.editedEmployee.location).subscribe(locationUpdateResponse => {
        this.onUpdateSuccess();
      }, (error: HttpErrorResponse) => { this.onError(error); });
  }

  private updateEmployeeProfile() {
    this.usersService.updateEmployeeProfile(this.editedEmployee.profile).subscribe(profileUpdateResponse => {
        if (this.includeAddress) {
          if (this.editedEmployee.location.id) {
            this.updateUserLocation();
          } else {
            this.createUserLocation(this.editedEmployee.user);
          }
        } else {
          this.onUpdateSuccess();
        }
      }, (error: HttpErrorResponse) => { this.onError(error); });
  }

  private updateUser() {
    this.usersService.updateUser(this.editedEmployee.user).subscribe(response => {
        this.updateEmployeeProfile();
      }, (error: HttpErrorResponse) => { this.onError(error); });
  }

  private onCreateSuccess(responseUser: User) {
    this.alertService.success(`Stworzono konto ${responseUser.name} ${responseUser.surname}`, autoCloseOptions);
    this.router.navigate(['/' + APP_ROUTES.emlpoyees]);
  }

  private onUpdateSuccess() {
    this.alertService.success(`Edytowano konto ${this.editedEmployee.user.name} ${this.editedEmployee.user.surname}`,
      autoCloseOptions);
    this.router.navigate(['/' + APP_ROUTES.emlpoyees]);
  }

  public onSubmit() {
    this.submit = true;
    this.addForm.markAllAsTouched();

    this.userForm.preSubmit();
    this.employeeForm.preSubmit();
    if (this.includeAddress) {
      this.locationForm.preSubmit();
    }

    if (this.addForm.invalid || !this.userForm.canSubmit() || !this.employeeForm.canSubmit() ||
      (this.includeAddress && !this.locationForm.canSubmit())) {
      return;
    }

    this.loading = true;
    this.invalidCredentials = false;

    if (this.isEditPage()) {
      this.updateEditedInstance();
      this.updateUser();
    } else {
      this.createUser();
    }
  }
}
