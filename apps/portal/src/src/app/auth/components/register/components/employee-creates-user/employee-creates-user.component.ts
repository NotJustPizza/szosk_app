import { Component } from '@angular/core';
import { AuthService } from '../../../../services/auth.service';
import { EmployeeService } from '../../../../services/employee.service';
import { Router, ActivatedRoute, Route } from '@angular/router';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { ValidatePesel } from 'src/app/shared/components/validation/validators/pesel-validator';
import { ValidateEmail } from 'src/app/shared/components/validation/validators/email-validator';
import { ValidatePhone } from '../../../../../shared/components/validation/validators/phone-validator';
import { ValidateAddressCode } from '../../../../../shared/components/validation/validators/addresscode-validator';
import { AlertService } from 'src/app/shared/services/alert.service';
import { EmployeeRegisterModel } from 'src/app/auth/models/employee-register-model';
import { BaseRegister } from 'src/app/auth/models/base-register';
import { OrganisationService } from 'src/app/auth/services/organisation.service';
import {ApiResponseHandlingService} from '../../../../../shared/services/api-response-handling.service';

@Component({
  selector: 'app-employee-creates-user',
  templateUrl: './employee-creates-user.component.html',
  styleUrls: ['./employee-creates-user.component.scss']
})
export class EmployeeCreatesUserComponent extends BaseRegister {
  public editedEmployee: EmployeeRegisterModel;
  permissions = [
    { id: 1, name: 'Permission 1' },
    { id: 2, name: 'Permission 2' },
    { id: 3, name: 'Permission 3' },
    { id: 4, name: 'Permission 4' },
    { id: 5, name: 'Permission 5' },
    { id: 6, name: 'Permission 6' },
    { id: 7, name: 'Permission 7' },
  ];
  instructorCheckbox = false;

  constructor(
    protected formBuilder: FormBuilder,
    protected authService: AuthService,
    protected organisationService: OrganisationService,
    protected alertService: AlertService,
    protected apiResponseHandlingService: ApiResponseHandlingService,
    protected router: Router,
    protected route: ActivatedRoute,
    private employeeService: EmployeeService
  ) {
    super(formBuilder, authService, organisationService, alertService, apiResponseHandlingService, router, route);
    this.initForm();
  }


  private initForm() {
    const employeeId = +this.route.snapshot.paramMap.get('id');
    this.editedEmployee = this.employeeService.getEmployee(employeeId);

    const organisation = this.editedEmployee?.organisationUuid || '';
    const name = this.editedEmployee?.name || '';
    const surname = this.editedEmployee?.surname || '';
    const pesel = this.editedEmployee?.pesel || '';
    const addressVoivodeship = this.editedEmployee?.addressVoivodeship || '';
    const addressStreet = this.editedEmployee?.addressStreet || '';
    const addressNumber = this.editedEmployee?.addressNumber || '';
    const addressCity = this.editedEmployee?.addressCity || '';
    const addressCode = this.editedEmployee?.addressCode || '';
    const email = this.editedEmployee?.email || '';
    const phone = this.editedEmployee?.phone || '';
    const permissionsSelect = this.editedEmployee?.permissions || '';
    const position = this.editedEmployee?.position || '';
    const instructorCheckbox = this.editedEmployee?.instructor || false;
    const instructorNumber = this.editedEmployee?.instructorNumber || '';

    this.registerForm = this.formBuilder.group({
      organisation: [organisation, Validators.required],
      name: [name, [Validators.required, Validators.minLength(2)]],
      surname: [surname, [Validators.required, Validators.minLength(2)]],
      pesel: [pesel, [Validators.required, ValidatePesel]],
      addressVoivodeship: [addressVoivodeship, Validators.required],
      addressStreet: [addressStreet, [Validators.required, Validators.minLength(2)]],
      addressNumber: [addressNumber, Validators.required],
      addressCity: [addressCity, [Validators.required, Validators.minLength(2)]],
      addressCode: [addressCode, [Validators.required, ValidateAddressCode]],
      email: [email, [Validators.required, ValidateEmail]],
      phone: [phone, [Validators.required, ValidatePhone]],
      permissionsSelect: [permissionsSelect, Validators.required],
      position: [position, [Validators.required, Validators.minLength(2)]],
      instructorCheckbox: [instructorCheckbox, Validators.required],
      instructorNumber: [instructorNumber, [Validators.minLength(6), Validators.maxLength(6)]]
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
    // TO DO when endpoint finished
  }
}
