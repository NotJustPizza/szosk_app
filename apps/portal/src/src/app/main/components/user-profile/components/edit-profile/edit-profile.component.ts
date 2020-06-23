import {AfterContentChecked, Component, OnInit, ViewChild} from '@angular/core';
import { APP_ROUTES, STAFF_PERMISSIONS } from 'src/app/main/routes-config/routes-config';
import {FormBuilder, FormGroup} from '@angular/forms';
import { AlertService } from 'src/app/shared/services/alert.service';
import { Router, ActivatedRoute } from '@angular/router';
import {UsersService} from '../../../../../shared/services/users/users.service';
import {UserRegisterComponent} from '../../../../../shared/components/register/components/user-register/user-register.component';
import {User} from '../../../../../shared/models/users/user-model';
import {autoCloseOptions} from '../../../../../shared/models/alert/alert-options';
import {HttpErrorResponse} from '@angular/common/http';
import {ApiResponseHandlingService} from '../../../../../shared/services/api-response-handling.service';
import {Student} from "../../../students/models/student";
import {AuthService} from "../../../../../auth/services/auth.service";
import {StudentProfile} from "../../../students/models/studentProfile";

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
  public responseErrorMessage = '';

  constructor(
    private formBuilder: FormBuilder,
    private alertService: AlertService,
    private usersService: UsersService,
    private apiResponseHandlingService: ApiResponseHandlingService,
    private authService: AuthService,
    private router: Router,
    private route: ActivatedRoute
  ) {  }

  @ViewChild(UserRegisterComponent) private userForm: UserRegisterComponent;

  ngOnInit() {
    this.initForm();
    this.getUser();
  }

  protected initForm() {
    this.editForm = this.formBuilder.group({});
  }

  private getUser() {
    this.usersService.getUserByUserId(this.authService.currentUser.value.id).subscribe((user) => {
      this.user = new User(
        user.uuid,
        user.pesel,
        user.name,
        user.surname,
        user.email,
        user.phone,
        user.is_active,
        user.student_profile,
        user.employee_profile,
        user.instructor_profile,
      );
      this.populateControls();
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

  private onError(error: HttpErrorResponse) {
    this.loading = false;
    this.invalidCredentials = true;
    this.showErrorMessage(error.error);
  }

  public onSubmit() {
    this.submit = true;
    this.editForm.markAllAsTouched();

    this.userForm.preSubmit();

    if (this.editForm.invalid) {
      return;
    }

    this.loading = true;
    this.invalidCredentials = false;

    this.updateEditedInstance();
    this.usersService.updateUser(this.user).subscribe(response => {
        this.alertService.success(`Pomyślnie edytowano konto `, autoCloseOptions);
          this.router.navigate(['/' + APP_ROUTES.userProfile]);
      },
        (error: HttpErrorResponse) => {
          this.onError(error);
        });
  }
}
