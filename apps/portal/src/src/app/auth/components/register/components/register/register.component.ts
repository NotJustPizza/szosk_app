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
import { ValidateNip } from 'src/app/shared/components/validation/validators/nip-validator';
import { ValidatePKK } from 'src/app/shared/components/validation/validators/pkk-validator';
import { ValidateIRN } from 'src/app/shared/components/validation/validators/irn-validator';
import { ApiResponseHandlingService } from '../../../../../shared/services/api-response-handling.service';
import {UsersService} from '../../../../../shared/services/users/users.service';
import {LocationModel} from "../../../../../shared/models/users/location-model";
import {CategoriesService} from "../../../../../shared/services/categories/categories.service";
import {CalendarService} from "../../../../../shared/services/calendar-service";
import {WorkingHours} from "../../../../../main/components/drives/models/working-hours";

@Component({
  selector: 'app-register',
  templateUrl: './register.component.html',
  styleUrls: ['./register.component.scss'],
})
export class RegisterComponent  extends BaseRegister {
  formTypes =  [
   { name: 'student', title: 'Rejestracja kursanta', onSubmit: this.onSubmitStudent, additionalFields: [
     { name: 'studentOrganisation', control: new FormControl('', Validators.required) },
     { name: 'pkk', control: new FormControl('', [Validators.required, ValidatePKK]) },
   ]
   },
   { name: 'owner', title: 'Rejestracja właściciela', onSubmit: this.onSubmitOwner, additionalFields: [
    { name: 'employeeWorkingHoursFrom', control: new FormControl('08:00', Validators.required) },
    { name: 'employeeWorkingHoursTo', control: new FormControl('16:00', Validators.required) },
    { name: 'employeeWorkingDays', control: new FormControl(['1', '2', '3', '4', '5'], Validators.required) },
    { name: 'organisationAddressVoivodeship', control: new FormControl('', Validators.required) },
    { name: 'organisationAddressStreet', control: new FormControl('', [Validators.required, Validators.minLength(2)]) },
    { name: 'organisationAddressNumber', control: new FormControl('', Validators.required) },
    { name: 'organisationAddressCity', control: new FormControl('', [Validators.required, Validators.minLength(2)]) },
    { name: 'organisationAddressCode', control: new FormControl('', [Validators.required, ValidateAddressCode]) },
    { name: 'organisationEmail', control: new FormControl('', [Validators.required, ValidateEmail]) },
    { name: 'organisationPhone', control: new FormControl('', [Validators.required, ValidatePhone]) },
    { name: 'organisationNip', control: new FormControl('', [Validators.required, ValidateNip]) },
    { name: 'organisationName', control: new FormControl('', [Validators.required, Validators.minLength(2)]) },
    { name: 'defaultBilling', control: new FormControl('', [Validators.required, Validators.min(1), Validators.max(10000)]) },
    { name: 'organisationCategories', control: new FormControl('', Validators.required) },
    { name: 'organisationWorkingHoursFrom', control: new FormControl('08:00', Validators.required) },
    { name: 'organisationWorkingHoursTo', control: new FormControl('16:00', Validators.required) },
    { name: 'organisationWorkingDays', control: new FormControl(['1', '2', '3', '4', '5'], Validators.required) },
  ]
   },
   { name: 'employee', title: 'Rejestracja pracownika', onSubmit: this.onSubmitEmployee, additionalFields: [
    { name: 'employeeWorkingHoursFrom', control: new FormControl('08:00', Validators.required) },
    { name: 'employeeWorkingHoursTo', control: new FormControl('16:00', Validators.required) },
    { name: 'employeeWorkingDays', control: new FormControl(['1', '2', '3', '4', '5'], Validators.required) },
    { name: 'organisationAddressVoivodeship', control: new FormControl('', Validators.required) },
    { name: 'organisation', control: new FormControl('', Validators.required) },
    { name: 'position', control: new FormControl('', [Validators.required, Validators.minLength(2)]) },
    { name: 'instructorNumber', control: new FormControl('', ValidateIRN) },
    { name: 'instructorCategories', control: new FormControl('', Validators.required) },
  ]
   },
  ];
  formType = this.formTypes.filter(form => form.name === 'student')[0];
  constructor(
    protected formBuilder: FormBuilder,
    protected authService: AuthService,
    protected organisationService: OrganisationService,
    protected alertService: AlertService,
    protected apiResponseHandlingService: ApiResponseHandlingService,
    protected usersService: UsersService,
    protected categoriesService: CategoriesService,
    protected calendarService: CalendarService,
    protected router: Router,
    protected route: ActivatedRoute,
  ) {
    super(formBuilder, authService, organisationService, alertService, apiResponseHandlingService,
      usersService, categoriesService, calendarService, router, route);
    this.organisationService.getOrganisations().subscribe(organisations => {
      this.organisations = organisations;
      this.route.queryParams.subscribe(param => {
        const organisationName = param['organisationName'];
        if (organisationName) {
          const organisation = [this.organisations.find(x => x.name.toLowerCase().trim() === organisationName.toLowerCase().trim())];
          if (organisation[0] !== undefined) {
            this.registerForm.controls['organisation'].setValue(organisation[0].uuid);
            this.organisations = organisation;
          }
        }
      });
    });
    this.initForm();
    this.setFormType('student');
  }

  setFormType(typeName: string) {
    this.removeAdditionalControls();
    this.formType = this.formTypes.filter(form => form.name === typeName)[0];
    this.addAdditionalControls();
    if (this.formType.name === 'owner') {
      this.onWorkingDaysChange('employee', ['1', '2', '3', '4', '5']);
      this.onWorkingDaysChange('organisation', ['1', '2', '3', '4', '5']);
    }
    if (this.formType.name === 'employee') {
      this.formControls['instructorCategories'].setValue(null);
      this.onWorkingDaysChange('employee', ['1', '2', '3', '4', '5']);
    }
    this.loading = false;
    this.invalidCredentials = true;
    this.responseErrorMessage = '';
  }

  addAdditionalControls() {
    // tslint:disable-next-line: forin
    for (const field of this.formType.additionalFields) {
      this.registerForm.addControl(field.name, field.control);
    }
  }

  removeAdditionalControls() {
    // tslint:disable-next-line: forin
    for (const field of this.formType.additionalFields) {
      this.registerForm.removeControl(field.name);
    }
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

  onSubmitStudent(formControls, authService, user: BaseRegisterModel) {
    const student: StudentRegisterModel = new StudentRegisterModel(
      user,
      formControls.studentOrganisation.value,
      formControls.pkk.value
    );
    return authService
      .registerStudent(student, formControls.captcha.value);
  }

  onSubmitOwner(formControls, authService, user: BaseRegisterModel) {
    const employeeWorkingHours: WorkingHours[] = [];
    if (this.nondefaultEmployeeWorkingHours) {
      for (const day of this.formControls.employeeWorkingDays.value) {
        const from = this.formControls['employeeWorkingHoursFrom'.concat(day.toString())].value;
        const to = this.formControls['employeeWorkingHoursTo'.concat(day.toString())].value;
        employeeWorkingHours.push(new WorkingHours(day, from, to));
        }
    } else {
      for (let i = 1; i < 6; i++) {
        const from = this.formControls.employeeWorkingHoursFrom.value;
        const to = this.formControls.employeeWorkingHoursTo.value;
        employeeWorkingHours.push(new WorkingHours(i, from, to));
      }
    }
    const organisationWorkingHours: WorkingHours[] = [];
    if (this.nondefaultOrganisationWorkingHours) {
      for (const day of this.formControls.organisationWorkingDays.value) {
        const from = this.formControls['organisationWorkingHoursFrom'.concat(day.toString())].value;
        const to = this.formControls['organisationWorkingHoursTo'.concat(day.toString())].value;
        organisationWorkingHours.push(new WorkingHours(day, from, to));
        }
    } else {
      for (let i = 1; i < 6; i++) {
        const from = this.formControls.organisationWorkingHoursFrom.value;
        const to = this.formControls.organisationWorkingHoursTo.value;
        organisationWorkingHours.push(new WorkingHours(i, from, to));
      }
    }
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
      formControls.organisationWorkingHoursFrom.value,
      formControls.organisationWorkingHoursTo.value,
      formControls.organisationCategories.value
    );
    return authService
      .registerOwner(owner, formControls.captcha.value);
  }

  onSubmitEmployee(formControls, authService, user: BaseRegisterModel) {
    const employeeWorkingHours: WorkingHours[] = [];
    if (this.nondefaultEmployeeWorkingHours) {
      for (const day of this.formControls.employeeWorkingDays.value) {
        const from = this.formControls['employeeWorkingHoursFrom'.concat(day.toString())].value;
        const to = this.formControls['employeeWorkingHoursTo'.concat(day.toString())].value;
        employeeWorkingHours.push(new WorkingHours(day, from, to));
        }
    } else {
      for (let i = 1; i < 6; i++) {
        const from = this.formControls.employeeWorkingHoursFrom.value;
        const to = this.formControls.employeeWorkingHoursTo.value;
        employeeWorkingHours.push(new WorkingHours(i, from, to));
      }
    }
    const employee: EmployeeRegisterModel = new EmployeeRegisterModel(
      user,
      formControls.organisation.value,
      [],
      formControls.position.value,
      this.instructorCheckbox,
      formControls.instructorNumber.value,
      formControls.instructorCategories.value
    );
    return authService
      .registerEmployee(employee, formControls.captcha.value);
  }

  areEmployeeHoursCorrect(): Boolean {
    if (this.nondefaultEmployeeWorkingHours) {
      for (const day of this.formControls.employeeWorkingDays.value) {
        const time1 = this.formControls['employeeWorkingHoursFrom'.concat(day.toString())].value;
        const time2 = this.formControls['employeeWorkingHoursTo'.concat(day.toString())].value;
        if (!this.calendarService.areTimesFollowing(time1, time2)) {
          return false;
        }
      }
    } else {
      const time1 = this.formControls.employeeWorkingHoursFrom.value;
      const time2 = this.formControls.employeeWorkingHoursTo.value;
      return this.calendarService.areTimesFollowing(time1, time2);
    }
    return true;
  }

  areOrganisationHoursCorrect(): Boolean {
    if (this.nondefaultOrganisationWorkingHours) {
      for (const day of this.formControls.organisationWorkingDays.value) {
        const time1 = this.formControls['organisationWorkingHoursFrom'.concat(day.toString())].value;
        const time2 = this.formControls['organisationWorkingHoursTo'.concat(day.toString())].value;
        if (!this.calendarService.areTimesFollowing(time1, time2)) {
          return false;
        }
      }
    } else {
      const time1 = this.formControls.organisationWorkingHoursFrom.value;
      const time2 = this.formControls.organisationWorkingHoursTo.value;
      return this.calendarService.areTimesFollowing(time1, time2);
    }
    return true;
  }

  public areHoursCorrect(): Boolean {
    if (this.formType.name === 'owner') {
      return this.areEmployeeHoursCorrect() && this.areOrganisationHoursCorrect();
    }
    if (this.formType.name === 'employee') {
      return this.areEmployeeHoursCorrect();
    }
    return true;
  }

  public onOrganisationChange() {
    const selectedOrganisation = this.formControls.organisation.value;
    /* TO DO when categories endpoint won't require token
    this.categoriesService.getCategoriesFromOrganisation(selectedOrganisation).subscribe( organisationCategories => {
      this.organisationCategories = organisationCategories;
    });
    Then replace the line below with this */
    this.organisationCategories = this.categoriesService.getPossibleCategories();
    if (this.formType.name === 'employee') {
      this.formControls['instructorCategories'].setValue(null);
    }
  }

  public isOrganisationSelected(): Boolean {
    if (this.formType.name === 'employee') {
      const selectedOrganisation = this.formControls.organisation.value;
      return selectedOrganisation !== '' && selectedOrganisation !== null;
    }
    return false;
  }

  public onWorkingDaysChange(fieldPrefix: string, days) {
    for (let i = 0; i < 6; i++) {
      this.registerForm.removeControl(fieldPrefix.concat('WorkingHoursFrom', i.toString()));
      this.registerForm.removeControl(fieldPrefix.concat('WorkingHoursTo', i.toString()));
    }
    for (const day of days) {
      this.registerForm.addControl(fieldPrefix.concat('WorkingHoursFrom', day.toString()), new FormControl('08:00', Validators.required));
      this.registerForm.addControl(fieldPrefix.concat('WorkingHoursTo', day.toString()), new FormControl('16:00', Validators.required));
    }
  }

  onSubmit() {
    this.submit = true;
    this.registerForm.markAllAsTouched();

    if (this.registerForm.invalid || !this.areHoursCorrect()) {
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

    this.formType.onSubmit(this.formControls, this.authService, user)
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
