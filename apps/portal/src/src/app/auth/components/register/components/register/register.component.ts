import { Component, ViewChild} from '@angular/core';
import { AuthService } from '../../../../services/auth.service';
import { Router, ActivatedRoute } from '@angular/router';
import { FormBuilder, Validators } from '@angular/forms';
import { AlertService } from 'src/app/shared/services/alert.service';
import { BaseRegister } from 'src/app/auth/models/base-register';
import { ValidatePesel } from 'src/app/shared/components/validation/validators/pesel-validator';
import { ValidateEmail } from 'src/app/shared/components/validation/validators/email-validator';
import { ValidateAddressCode } from 'src/app/shared/components/validation/validators/addresscode-validator';
import { ValidatePhone } from 'src/app/shared/components/validation/validators/phone-validator';
import { autoCloseOptions } from 'src/app/shared/models/alert/alert-options';
import { OrganisationService } from 'src/app/auth/services/organisation.service';
import { HttpErrorResponse } from '@angular/common/http';
import { APP_ROUTES } from 'src/app/main/routes-config/routes-config';
import { StudentRegisterModel } from 'src/app/auth/models/student-register-model';
import { BaseRegisterModel } from 'src/app/auth/models/base-register-model';
import { OwnerRegisterModel } from 'src/app/auth/models/owner-register-model';
import { EmployeeRegisterModel } from 'src/app/auth/models/employee-register-model';
import { ApiResponseHandlingService } from '../../../../../shared/services/api-response-handling.service';
import {UsersService} from '../../../../../shared/services/users/users.service';
import {LocationModel} from '../../../../../shared/models/users/location-model';
import {CalendarService} from '../../../../../shared/services/calendar-service';
import {StudentRegisterComponent} from './components/student-register/student-register.component';
import {OwnerRegisterComponent} from './components/owner-register/owner-register.component';
import {EmployeeRegisterComponent} from './components/employee-register/employee-register.component';

@Component({
  selector: 'app-register',
  templateUrl: './register.component.html',
  styleUrls: ['./register.component.scss'],
})
export class RegisterComponent  extends BaseRegister {
  private formTypes =  [
   { name: 'student', title: 'Rejestracja kursanta', onSubmit: this.onSubmitStudent.bind(this) },
   { name: 'owner', title: 'Rejestracja właściciela', onSubmit: this.onSubmitOwner.bind(this) },
   { name: 'employee', title: 'Rejestracja pracownika', onSubmit: this.onSubmitEmployee.bind(this) }
  ];
  private formType = this.formTypes.filter(form => form.name === 'student')[0];
  private voivodeships;
  @ViewChild(StudentRegisterComponent) private studentForm: StudentRegisterComponent;
  @ViewChild(OwnerRegisterComponent) private ownerForm: OwnerRegisterComponent;
  @ViewChild(EmployeeRegisterComponent) private employeeForm: EmployeeRegisterComponent;

  constructor(
    protected formBuilder: FormBuilder,
    protected authService: AuthService,
    protected organisationService: OrganisationService,
    protected alertService: AlertService,
    protected apiResponseHandlingService: ApiResponseHandlingService,
    protected usersService: UsersService,
    protected calendarService: CalendarService,
    protected router: Router,
    protected route: ActivatedRoute,
  ) {
    super(formBuilder, authService, organisationService, alertService, apiResponseHandlingService,
      usersService, calendarService, router, route);
    this.initForm();
    this.voivodeships = this.usersService.getVoivodeships();
    this.setFormType('student');
  }

  setFormType(typeName: string) {
    this.formType = this.formTypes.filter(form => form.name === typeName)[0];
    this.loading = false;
    this.invalidCredentials = true;
    this.responseErrorMessage = '';
  }

  initForm() {
    this.registerForm = this.formBuilder.group({
      name: ['', [Validators.required, Validators.minLength(2)], ],
      surname: ['', [Validators.required, Validators.minLength(2)]],
      pesel: ['', [Validators.required, ValidatePesel]],
      addressVoivodeship: ['', Validators.required],
      addressStreet: ['', [Validators.required, Validators.minLength(2)]],
      addressNumber: ['', Validators.required],
      addressCity: ['', [Validators.required, Validators.minLength(2)]],
      addressCode: ['', [Validators.required, ValidateAddressCode]],
      email: ['', [Validators.required, ValidateEmail]],
      phone: ['', [Validators.required, ValidatePhone]],
      password: ['', [Validators.required, Validators.minLength(8)]],
      privacyPolicyCheckbox: [false, Validators.requiredTrue],
      captcha: [null, Validators.required]
    });
  }

  onSubmitStudent(user: BaseRegisterModel) {
    const formControls = this.studentForm.getControls();
    const student: StudentRegisterModel = new StudentRegisterModel(
      user,
      formControls.studentOrganisation.value,
      formControls.pkk.value
    );
    return this.authService
      .registerStudent(student, this.formControls.captcha.value);
  }

  onSubmitOwner(user: BaseRegisterModel) {
    const formControls = this.ownerForm.getControls();
    const ownerWorkingHours = this.calendarService.getFormWorkingHours('employee',
      this.ownerForm.nondefaultEmployeeWorkingHours, formControls);
    const organisationWorkingHours = this.calendarService.getFormWorkingHours('organisation',
      this.ownerForm.nondefaultOrganisationWorkingHours, formControls);
    const owner: OwnerRegisterModel = new OwnerRegisterModel(
      user,
      formControls.organisationName.value,
      formControls.defaultBilling.value,
      formControls.organisationAddressVoivodeship.value,
      formControls.organisationAddressStreet.value,
      formControls.organisationAddressNumber.value,
      formControls.organisationAddressCity.value,
      formControls.organisationAddressCode.value,
      formControls.organisationEmail.value,
      formControls.organisationPhone.value,
      formControls.organisationNip.value,
      formControls.organisationCategories.value,
      organisationWorkingHours,
      ownerWorkingHours
    );
    return this.authService
      .registerOwner(owner, this.formControls.captcha.value);
  }

  onSubmitEmployee(user: BaseRegisterModel) {
    const formControls = this.employeeForm.getControls();
    const employeeWorkingHours = this.calendarService.getFormWorkingHours('employee',
      this.employeeForm.nondefaultEmployeeWorkingHours, formControls);
    const employee: EmployeeRegisterModel = new EmployeeRegisterModel(
      user,
      formControls.organisation.value,
      [],
      formControls.position.value,
      this.employeeForm.instructorCheckbox,
      formControls.instructorNumber.value,
      formControls.instructorCategories.value,
      employeeWorkingHours
    );
    return this.authService
      .registerEmployee(employee, this.formControls.captcha.value);
  }

  canSubmit() {
    if (this.formType.name === 'student') {
      return this.studentForm.canSubmit();
    }
    if (this.formType.name === 'owner') {
      return this.ownerForm.canSubmit();
    }
    if (this.formType.name === 'employee') {
      return this.employeeForm.canSubmit();
    }
    return true;
  }

  preSubmit() {
    if (this.formType.name === 'student') {
      return this.studentForm.preSubmit();
    }
    if (this.formType.name === 'owner') {
      return this.ownerForm.preSubmit();
    }
    if (this.formType.name === 'employee') {
      return this.employeeForm.preSubmit();
    }
  }

  onSubmit() {
    this.submit = true;
    this.registerForm.markAllAsTouched();

    this.preSubmit();
    if (this.registerForm.invalid || !this.canSubmit()) {
       return;
    }

    this.loading = true;
    this.invalidCredentials = false;
    const user: BaseRegisterModel = {
      id: 0,
      password: this.formControls.password.value,
      name: this.formControls.name.value,
      surname: this.formControls.surname.value,
      pesel: this.formControls.pesel.value,
      location: new LocationModel(this.formControls.addressVoivodeship.value,
        this.formControls.addressStreet.value,
        this.formControls.addressNumber.value,
        this.formControls.addressCity.value,
        this.formControls.addressCode.value),
      email: this.formControls.email.value,
      phone: this.formControls.phone.value,
    };

    this.formType.onSubmit(user)
      .subscribe(
        (response: Response) => {
            this.alertService.success('Utworzono konto', autoCloseOptions);
            this.router.navigate(['/' + APP_ROUTES.login]);
        },
        (error: HttpErrorResponse) => {
          this.loading = false;
          this.invalidCredentials = true;
          this.showErrorMessage(error.error);
        });
  }
}
