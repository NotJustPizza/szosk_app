import { Component } from '@angular/core';
import { AuthService } from '../../../../services/auth.service';
import { Router, ActivatedRoute, Route } from '@angular/router';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { ValidatePesel } from 'src/app/shared/components/validation/validators/pesel-validator';
import { ValidateEmail } from 'src/app/shared/components/validation/validators/email-validator';
import { ValidatePhone } from '../../../../../shared/components/validation/validators/phone-validator';
import { ValidateAddressCode } from '../../../../../shared/components/validation/validators/addresscode-validator';
import { AlertService } from 'src/app/shared/services/alert.service';
import { BaseRegister } from 'src/app/auth/models/base-register';
import { OrganisationService } from 'src/app/auth/services/organisation.service';
import { autoCloseOptions } from 'src/app/shared/models/alert/alert-options';
import { APP_ROUTES } from 'src/app/main/routes-config/routes-config';
import { HttpErrorResponse } from '@angular/common/http';

@Component({
  selector: 'app-employee-register',
  templateUrl: './employee-register.component.html',
  styleUrls: ['./employee-register.component.scss']
})
export class EmployeeRegisterComponent extends BaseRegister {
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
  }

  private initForm() {
    this.registerForm = this.formBuilder.group({
      organisation: ['', Validators.required],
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
      position: ['', [Validators.required, Validators.minLength(2)]],
      instructorCheckbox: [false, Validators.required],
      instructorNumber: ['', Validators.minLength(6)],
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
      .registerEmployee(this.formControls.pesel.value, this.formControls.password.value, this.formControls.name.value,
         this.formControls.surname.value, this.formControls.email.value, this.formControls.phone.value,
         this.formControls.position.value, this.formControls.organisation.value, this.formControls.addressVoivodeship.value,
         this.formControls.addressStreet.value, this.formControls.addressNumber.value, this.formControls.addressCity.value,
         this.formControls.addressCode.value, this.formControls.instructorCheckbox.value, this.formControls.instructorNumber.value)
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
