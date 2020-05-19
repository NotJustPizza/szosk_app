import { Component } from '@angular/core';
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

@Component({
  selector: 'app-student-register',
  templateUrl: './student-register.component.html',
  styleUrls: ['./student-register.component.scss'],
})
export class StudentRegisterComponent extends BaseRegister {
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

  }

  initForm() {
    this.registerForm = this.formBuilder.group({
      organisation: ['', Validators.required],
      name: ['', [Validators.required, Validators.minLength(2)]],
      surname: ['', [Validators.required, Validators.minLength(2)]],
      pesel: ['', [Validators.required, ValidatePesel]],
      pkk: ['', [Validators.required, Validators.minLength(20)]],
      addressVoivodeship: ['', Validators.required],
      addressStreet: ['', [Validators.required, Validators.minLength(2)]],
      addressNumber: ['', Validators.required],
      addressCity: ['', [Validators.required, Validators.minLength(2)]],
      addressCode: ['', [Validators.required, ValidateAddressCode]],
      email: ['', [Validators.required, ValidateEmail]],
      phone: ['', [Validators.required, ValidatePhone]],
      password: ['', [Validators.required, Validators.minLength(8)]],
      privacyPolicyCheckbox: [false, Validators.requiredTrue]
    });
  }

  onSubmit() {
    this.submit = true;
    this.registerForm.markAllAsTouched();

    if (this.registerForm.invalid) {
      return;
    }
    this.loading = true;
    this.invalidCredentials = false;
    this.authService
      .registerStudent(this.formControls.pesel.value, this.formControls.password.value, this.formControls.name.value,
         this.formControls.surname.value, this.formControls.email.value, this.formControls.phone.value,
         this.formControls.pkk.value, this.formControls.organisation.value, this.formControls.addressVoivodeship.value,
         this.formControls.addressStreet.value, this.formControls.addressNumber.value, this.formControls.addressCity.value,
         this.formControls.addressCode.value)
      .subscribe(
        (response) => {
          console.log(response);
          this.alertService.success('Utworzono konto', autoCloseOptions);
          this.router.navigate(['/' + APP_ROUTES.login]);
        },
        (error: HttpErrorResponse) => {
          this.alertService.warn('Podano nieprawidłowe dane', autoCloseOptions);
          console.log(error.error);
          console.log(error.headers);
          console.log(error.message);
          console.log(error.name);
          console.log(error.ok);
          console.log(error.status);
          console.log(error.statusText);
          console.log(error.type);
          console.log("Błąd");
          this.loading = false;
          this.invalidCredentials = true;
        }
      );
  }
}
