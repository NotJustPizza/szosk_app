import { Component } from '@angular/core';
import { AuthService } from '../../../../services/auth.service';
import { Router, ActivatedRoute } from '@angular/router';
import { FormBuilder, Validators, AbstractControl, FormControl } from '@angular/forms';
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

@Component({
  selector: 'app-register',
  templateUrl: './register.component.html',
  styleUrls: ['./register.component.scss'],
})
export class RegisterComponent  extends BaseRegister {
  formTypes =  [
   { name: 'student', title: 'Rejestracja kursanta', onSubmit: this.onSumbitStudent, additionalFields: [
     { name: 'studentOrganisation', control: new FormControl('', Validators.required) },
     { name: 'pkk', control: new FormControl('', [Validators.required, Validators.minLength(20)]) },
   ]
   },
   { name: 'owner', title: 'Rejestracja właściciela', onSubmit: this.onSumbitOwner, additionalFields: [
    { name: 'organisationName', control: new FormControl('', [Validators.required, Validators.minLength(2)]) },
    { name: 'defaultBilling', control: new FormControl('', [Validators.required, Validators.min(1), Validators.max(10000)]) },
  ]
   },
   { name: 'employee', title: 'Rejestracja pracownika', onSubmit: this.onSumbitEmployee, additionalFields: [
    { name: 'organisation', control: new FormControl('', Validators.required) },
    { name: 'position', control: new FormControl('', [Validators.required, Validators.minLength(2)]) },
    { name: 'instructorCheckbox', control: new FormControl(false, Validators.required) },
    { name: 'instructorNumber', control: new FormControl('', Validators.minLength(6)) },
  ]
   },
  ];
  formType = this.formTypes.filter(form => form.name === 'student')[0];
  instructorCheckbox = false;
  constructor(
    protected formBuilder: FormBuilder,
    protected authService: AuthService,
    protected organisationService: OrganisationService,
    protected alertService: AlertService,
    protected router: Router,
    protected route: ActivatedRoute,
  ) {
    super(formBuilder, authService, organisationService, alertService, router, route);
    this.initForm();
    this.setFormType('student');
  }

  setFormType(typeName: string) {
    this.removeAdditionalControls();
    this.formType = this.formTypes.filter(form => form.name === typeName)[0];
    this.addAdditionalControls();
    this.loading = false;
    this.invalidCredentials = true;
  }

  addAdditionalControls() {
    // tslint:disable-next-line: forin
    for (const field of this.formType.additionalFields) {
      this.registerForm.addControl(field.name, field.control);
    }
    this.registerForm.updateValueAndValidity();
  }

  removeAdditionalControls() {
    // tslint:disable-next-line: forin
    for (const field of this.formType.additionalFields) {
      this.registerForm.removeControl(field.name);
    }
    this.registerForm.updateValueAndValidity();
  }

  initForm() {
    this.registerForm = this.formBuilder.group({
      name: ['', [Validators.required, Validators.minLength(2)]],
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

  onSumbitStudent(user: BaseRegisterModel) {
    const student: StudentRegisterModel = new StudentRegisterModel(
      user,
      this.formControls.organisation.value,
      this.formControls.pkk.value
    );
    return this.authService
      .registerStudent(student);
  }

  onSumbitOwner(user: BaseRegisterModel) {
    const owner: OwnerRegisterModel = new OwnerRegisterModel(
      user,
      this.formControls.organisationName.value,
      this.formControls.defaultBilling.value
    );
    return this.authService
      .registerOwner(owner);
  }

  onSumbitEmployee(user: BaseRegisterModel) {
    const employee: EmployeeRegisterModel = new EmployeeRegisterModel(
      user,
      this.formControls.organisation.value,
      [],
      this.formControls.position.value,
      this.formControls.instructorCheckbox.value,
      this.formControls.instructorNumber.value
    );
    return this.authService
      .registerEmployee(employee);
  }

  onSubmit() {
    this.submit = true;
    this.registerForm.markAllAsTouched();

    if (this.registerForm.invalid) {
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
      addressVoivodeship: this.formControls.addressVoivodeship.value,
      addressStreet: this.formControls.addressStreet.value,
      addressNumber: this.formControls.addressNumber.value,
      addressCity: this.formControls.addressCity.value,
      addressCode: this.formControls.addressCode.value,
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
