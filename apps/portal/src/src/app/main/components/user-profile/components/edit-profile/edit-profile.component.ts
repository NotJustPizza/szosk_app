import {AfterContentChecked, Component, OnInit, ViewChild} from '@angular/core';
import { APP_ROUTES, STAFF_PERMISSIONS } from 'src/app/main/routes-config/routes-config';
import {FormBuilder, FormGroup} from '@angular/forms';
import { AlertService } from 'src/app/shared/services/alert.service';
import { Router } from '@angular/router';
import {UserRegisterComponent} from '../../../../../shared/components/register/components/user-register/user-register.component';
import {User} from '../../../../../shared/models/users/user-model';
import {autoCloseOptions} from '../../../../../shared/models/alert/alert-options';
import {HttpErrorResponse} from '@angular/common/http';
import {ApiResponseHandlingService} from '../../../../../shared/services/api-response-handling.service';
import {AuthService} from '../../../../../auth/services/auth.service';
import {UsersService} from '../../../../../shared/services/users/users.service';
import {UserLocation} from '../../../../../shared/models/users/user-locations';
import {UserLocationComponent} from '../../../../../shared/components/register/components/user-location/user-location.component';
@Component({
  selector: 'app-edit-profile',
  templateUrl: 'edit-profile.component.html',
  styleUrls: ['edit-profile.component.scss']
})

export class EditProfileComponent implements OnInit, AfterContentChecked {
  public editForm: FormGroup;
  public loading = false;
  public submit = false;
  public invalidCredentials = false;
  public APP_ROUTES = APP_ROUTES;
  public STAFF_PERMISSIONS = STAFF_PERMISSIONS;
  private user: User;
  private userLocation: UserLocation;
  private includeAddress = true;
  public responseErrorMessage = '';

  constructor(
    private formBuilder: FormBuilder,
    private alertService: AlertService,
    private usersService: UsersService,
    private apiResponseHandlingService: ApiResponseHandlingService,
    private authService: AuthService,
    private router: Router
  ) {}

  @ViewChild(UserRegisterComponent) private userForm: UserRegisterComponent;
  @ViewChild(UserLocationComponent) private locationForm: UserLocationComponent;

  ngOnInit() {
    this.initForm();
    this.getUser();
  }

  protected initForm() {
    this.editForm = this.formBuilder.group({
      includeAddressCheckbox: [this.includeAddress]
    });
  }

  private getUserLocation() {
    this.usersService.getUserLocationsByUserId(this.user.id).subscribe((locations) => {
      const location = this.usersService.getUserPrimaryLocationFromResponse(locations);
      this.userLocation = location;
      this.populateControls();
    });
  }

  private getUser() {
    this.usersService.getUserByUserId(this.authService.currentUser.value.id).subscribe((user) => {
      this.user = this.usersService.getUserFromResponse(user);
      this.getUserLocation();
    });
  }

  public ngAfterContentChecked(): void {
    if (this.userForm) {
      this.userForm.formControls['pesel'].disable();
      this.userForm.formControls['email'].disable();
    }
  }

  private populateControls() {
    this.userForm.formControls['name'].setValue(this.user.name);
    this.userForm.formControls['surname'].setValue(this.user.surname);
    this.userForm.formControls['pesel'].setValue(this.user.pesel);
    this.userForm.formControls['email'].setValue(this.user.email);
    this.userForm.formControls['phone'].setValue(this.user.phone);
    if (this.userLocation) {
      this.locationForm.formControls['addressStreet'].setValue(this.userLocation.address1);
      this.locationForm.formControls['addressNumber'].setValue(this.userLocation.address2);
      this.locationForm.formControls['addressCity'].setValue(this.userLocation.city);
      this.locationForm.formControls['addressCode'].setValue(this.userLocation.zipCode);
      this.locationForm.formControls['addressVoivodeship'].setValue(this.userLocation.voivodeship);
    } else {
      this.includeAddress = false;
    }
  }

  private updateEditedInstance() {
    this.user = new User(
      this.user.id,
      this.userForm.formControls['pesel'].value,
      this.userForm.formControls['name'].value,
      this.userForm.formControls['surname'].value,
      this.userForm.formControls['email'].value,
      this.userForm.formControls['phone'].value,
      this.user.isActive,
      this.user.studentProfile,
      this.user.employeeProfile,
      this.user.instructorProfile,
    );
    if (this.includeAddress) {
      this.userLocation = new UserLocation(
        this.userLocation.id,
        this.locationForm.formControls['addressStreet'].value,
        this.locationForm.formControls['addressNumber'].value,
        this.locationForm.formControls['addressCode'].value,
        this.locationForm.formControls['addressVoivodeship'].value,
        this.locationForm.formControls['addressCity'].value,
        'PL',
        true,
        this.user.id,
        null
      );
    } else {
      this.userLocation = null;
    }
  }

  private createUserLocation() {
    const location = new UserLocation(
      null,
      this.locationForm.formControls['addressStreet'].value,
      this.locationForm.formControls['addressNumber'].value,
      this.locationForm.formControls['addressCode'].value,
      this.locationForm.formControls['addressVoivodeship'].value,
      this.locationForm.formControls['addressCity'].value,
      'PL',
      true,
      this.user.id,
      null
    );
    this.usersService.createUserLocation(location).subscribe(locationCreateResponse => {
        this.onUpdateSuccess();
      }, (error: HttpErrorResponse) => { this.onError(error); });
  }

  private updateUserLocation() {
    this.usersService.updateUserLocation(this.userLocation).subscribe(locationUpdateResponse => {
        this.onUpdateSuccess();
      }, (error: HttpErrorResponse) => { this.onError(error); });
  }

  private updateUser() {
    this.usersService.updateUser(this.user).subscribe(response => {
        if (this.includeAddress) {
          if (this.userLocation.id) {
            this.updateUserLocation();
          } else {
            this.createUserLocation();
          }
        } else {
          this.onUpdateSuccess();
        }
      }, (error: HttpErrorResponse) => { this.onError(error); });
  }

  showErrorMessage(fields) {
    const fieldNamesMap = {
      'name': 'Imię',
      'surname': 'Nazwisko',
      'pesel': 'Pesel',
      'email': 'Email',
      'phone': 'Numer telefonu',
    };
    this.responseErrorMessage = this.apiResponseHandlingService.getErrorMessage(fieldNamesMap, fields);
  }

  private onUpdateSuccess() {
    this.alertService.success(`Pomyślnie edytowano konto`, autoCloseOptions);
    this.router.navigate(['/' + APP_ROUTES.userProfile]);
  }

  private onError(error: HttpErrorResponse) {
    this.loading = false;
    this.invalidCredentials = true;
    this.showErrorMessage(error.error);
  }

  public onSubmit() {
    this.submit = true;
    this.editForm.markAllAsTouched();

    this.userForm.preSubmit();
    if (this.includeAddress) {
      this.locationForm.preSubmit();
    }

    if (this.editForm.invalid || (this.includeAddress && !this.locationForm.canSubmit())) {
      return;
    }

    this.loading = true;
    this.invalidCredentials = false;

    this.updateEditedInstance();
    this.updateUser();
  }
}
