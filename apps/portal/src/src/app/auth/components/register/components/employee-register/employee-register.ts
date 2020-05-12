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

@Component({
  selector: 'app-employee-register',
  templateUrl: './employee-register.component.html',
  styleUrls: ['./employee-register.component.scss']
})
export class EmployeeRegisterComponent extends BaseRegister {
  instructorCheckbox = false;
  organisations = [
    { id: 1, name: 'ABC' },
    { id: 2, name: 'XYZ' },
    { id: 3, name: 'GFH' },
    { id: 4, name: 'JKL' },
    { id: 5, name: 'QWERTY' },
  ];

  constructor(
    protected formBuilder: FormBuilder,
    protected authService: AuthService,
    protected alertService: AlertService,
    protected router: Router,
    private route: ActivatedRoute,
  ) {
    super(formBuilder, authService, alertService, router);
    this.initForm();
    this.route.queryParams.subscribe(param => {
      const organisationName = param['organisationName'];
      if (organisationName) {
        const organisation = [this.organisations.find(x => x.name.toLowerCase().trim() === organisationName.toLowerCase().trim())];
        if (organisation[0] !== undefined) {
          this.registerForm.controls['organisation'].setValue(organisation[0].id);
          this.organisations = organisation;
        }
      }
    });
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
      position: [''],
      instructorCheckbox: [false, Validators.required],
      instructorNumber: ['', [Validators.minLength(6), Validators.maxLength(6)]],
    });
  }
}
