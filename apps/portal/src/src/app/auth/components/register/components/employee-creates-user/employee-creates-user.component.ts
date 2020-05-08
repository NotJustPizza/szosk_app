import { Component, OnInit, OnDestroy } from '@angular/core';
import { AuthService } from '../../../../services/auth.service';
import { EmployeeService } from '../../../../services/employee.service';
import { Router, ActivatedRoute } from '@angular/router';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { ValidatePesel } from 'src/app/shared/components/validation/validators/pesel-validator';
import { APP_ROUTES } from '../../../../../main/routes-config/routes-config';
import { ValidateEmail } from 'src/app/shared/components/validation/validators/email-validator';
import { ValidatePhone } from '../../../../../shared/components/validation/validators/phone-validator';
import { ValidateAddressCode } from '../../../../../shared/components/validation/validators/addresscode-validator';
import { AlertService } from 'src/app/shared/services/alert.service';
import { autoCloseOptions } from 'src/app/shared/models/alert/alert-options';
import { Employee } from 'src/app/auth/models/employee';

@Component({
  selector: 'app-employee-creates-user',
  templateUrl: './employee-creates-user.component.html',
  styleUrls: ['./employee-creates-user.component.scss']
})
export class EmployeeCreatesUserComponent implements OnInit {
  public registerForm: FormGroup;
  public loading = false;
  public submit = false;
  public invalidCredentials = false;
  public APP_ROUTES = APP_ROUTES;
  private returnUrl: string;
  public editedEmployee: Employee;

  voivodeships = [
    { id: 1, name: 'Dolnośląskie' },
    { id: 2, name: 'Kujawsko-pomorskie' },
    { id: 3, name: 'Lubelskie' },
    { id: 4, name: 'Lubuskie' },
    { id: 5, name: 'Łódzkie' },
    { id: 6, name: 'Małopolskie' },
    { id: 7, name: 'Mazowieckie' },
    { id: 8, name: 'Opolskie' },
    { id: 9, name: 'Podkarpackie' },
    { id: 10, name: 'Podlaskie' },
    { id: 11, name: 'Pomorskie' },
    { id: 12, name: 'Śląskie' },
    { id: 13, name: 'Świętokrzyskie' },
    { id: 14, name: 'Warmińsko-mazurskie' },
    { id: 15, name: 'Wielkopolskie' },
    { id: 16, name: 'Zachodniopomorskie' },
  ];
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
    private formBuilder: FormBuilder,
    private authService: AuthService,
    private employeeService: EmployeeService,
    private alertService: AlertService,
    private router: Router,
    private route: ActivatedRoute,
  ) {
    if (this.authService.getCurrentUser()) {
      this.router.navigate(['/']);
    }
  }

  get formControls() {
    return this.registerForm.controls;
  }

  ngOnInit() {
    const employeeId = +this.route.snapshot.paramMap.get('id');
    this.editedEmployee = this.employeeService.getEmployee(employeeId);
    this.initForm();
  }

  private initForm() {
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
      position: [position],
      instructorCheckbox: [instructorCheckbox, Validators.required],
      instructorNumber: [instructorNumber, [Validators.minLength(6), Validators.maxLength(6)]],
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
    this.alertService.success('Utworzono konto', autoCloseOptions);
    this.router.navigate(['/' + APP_ROUTES.login]);
  }
}
