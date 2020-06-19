import { Component } from '@angular/core';
import {FormBuilder, FormControl, FormGroup, Validators} from '@angular/forms';
import {OrganisationService} from '../../../../../../services/organisation.service';
import {ValidateAddressCode} from "../../../../../../../shared/components/validation/validators/addresscode-validator";
import {ValidateEmail} from "../../../../../../../shared/components/validation/validators/email-validator";
import {ValidatePhone} from "../../../../../../../shared/components/validation/validators/phone-validator";
import {ValidateNip} from "../../../../../../../shared/components/validation/validators/nip-validator";
import {UsersService} from "../../../../../../../shared/services/users/users.service";
import {CategoriesService} from "../../../../../../../shared/services/categories/categories.service";
import {CalendarService} from "../../../../../../../shared/services/calendar-service";

@Component({
  selector: 'app-owner-register',
  templateUrl: './owner-register.component.html',
  styleUrls: ['./owner-register.component.scss']
})
export class OwnerRegisterComponent {
  public registerForm: FormGroup;
  public submit = false;
  private voivodeships;
  private days;
  private globalCategories;
  public nondefaultOrganisationWorkingHours = false;
  public nondefaultEmployeeWorkingHours = false;

  constructor(
    protected formBuilder: FormBuilder,
    protected organisationService: OrganisationService,
    protected usersService: UsersService,
    protected categoriesService: CategoriesService,
    protected calendarService: CalendarService,
  ) {
    this.initForm();
    this.voivodeships = this.usersService.getVoivodeships();
    this.days = this.calendarService.getPossibleDays();
    /* TO DO when categories endpoint won't require token
    this.categoriesService.getGlobalCategories().subscribe( globalCategories => {
      this.globalCategories = globalCategories;
    });
    Then replace the line below with this */
    this.globalCategories = categoriesService.getPossibleCategories();
  }

  initForm() {
    this.registerForm = this.formBuilder.group({
      employeeWorkingHoursFrom: ['08:00', Validators.required],
      employeeWorkingHoursTo: ['16:00', Validators.required],
      employeeWorkingDays: [['1', '2', '3', '4', '5'], Validators.required],
      organisationAddressVoivodeship: ['', Validators.required],
      organisationAddressStreet: ['', [Validators.required, Validators.minLength(2)]],
      organisationAddressNumber: ['', Validators.required],
      organisationAddressCity: ['', [Validators.required, Validators.minLength(2)]],
      organisationAddressCode: ['', [Validators.required, ValidateAddressCode]],
      organisationEmail: ['', [Validators.required, ValidateEmail]],
      organisationPhone: ['', [Validators.required, ValidatePhone]],
      organisationNip: ['', [Validators.required, ValidateNip]],
      organisationName: ['', [Validators.required, Validators.minLength(2)]],
      defaultBilling: ['', [Validators.required, Validators.min(1), Validators.max(10000)]],
      organisationCategories: ['', Validators.required],
      organisationWorkingHoursFrom: ['08:00', Validators.required],
      organisationWorkingHoursTo: ['16:00', Validators.required],
      organisationWorkingDays: [['1', '2', '3', '4', '5'], Validators.required],
    });
    this.onWorkingDaysChange('employee', ['1', '2', '3', '4', '5']);
    this.onWorkingDaysChange('organisation', ['1', '2', '3', '4', '5']);
  }

  get formControls() {
    return this.registerForm.controls;
  }

  areEmployeeHoursCorrect(): Boolean {
    return this.calendarService.areFormWorkingHoursCorrect('employee',
      this.nondefaultEmployeeWorkingHours, this.formControls);
  }

  areOrganisationHoursCorrect(): Boolean {
    return this.calendarService.areFormWorkingHoursCorrect('organisation',
      this.nondefaultOrganisationWorkingHours, this.formControls);
  }

  public onWorkingDaysChange(prefix: string, days) {
    for (let i = 0; i < 7; i++) {
      const dayControlExists = this.registerForm.get(`${prefix}WorkingHoursFrom${i}`);
      if (dayControlExists && !days.includes(i.toString())) {
        this.registerForm.removeControl(`${prefix}WorkingHoursFrom${i}`);
        this.registerForm.removeControl(`${prefix}WorkingHoursTo${i}`);
      }
      if (!dayControlExists && days.includes(i.toString())) {
        this.registerForm.addControl((`${prefix}WorkingHoursFrom${i}`), new FormControl('08:00', Validators.required));
        this.registerForm.addControl((`${prefix}WorkingHoursTo${i}`), new FormControl('16:00', Validators.required));
      }
    }
  }

  public preSubmit() {
    this.submit = true;
    this.registerForm.markAllAsTouched();
  }

  public canSubmit() {
    return !this.registerForm.invalid && this.areEmployeeHoursCorrect() && this.areOrganisationHoursCorrect();
  }

  public getControls() {
    return this.registerForm.controls;
  }
}
