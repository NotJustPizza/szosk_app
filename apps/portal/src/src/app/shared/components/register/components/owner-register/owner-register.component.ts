import {Component, ViewChild} from '@angular/core';
import {FormBuilder, FormGroup, Validators} from '@angular/forms';
import {ValidateAddressCode} from '../../../validation/validators/addresscode-validator';
import {ValidatePhone} from '../../../validation/validators/phone-validator';
import {ValidateEmail} from '../../../validation/validators/email-validator';
import {ValidateNip} from '../../../validation/validators/nip-validator';
import {OrganisationService} from '../../../../../auth/services/organisation.service';
import {UsersService} from '../../../../services/users/users.service';
import {CategoriesService} from '../../../../services/categories/categories.service';
import {CalendarService} from '../../../../services/calendar-service';
import {WorkingHoursComponent} from '../working-hours/working-hours.component';

@Component({
  selector: 'app-owner-register',
  templateUrl: './owner-register.component.html',
  styleUrls: ['./owner-register.component.scss']
})
export class OwnerRegisterComponent {
  public registerForm: FormGroup;
  public submit = false;
  private voivodeships;
  private globalCategories;
  private ownerWorkingHoursFormName = 'owner';
  private organisationWorkingHoursFormName = 'organisation';

  constructor(
    protected formBuilder: FormBuilder,
    protected organisationService: OrganisationService,
    protected usersService: UsersService,
    protected categoriesService: CategoriesService,
    protected calendarService: CalendarService,
  ) {
    this.initForm();
    this.voivodeships = this.usersService.getVoivodeships();
    this.categoriesService.getGlobalCategories().subscribe( globalCategories => {
      this.globalCategories = globalCategories;
    });
  }

  @ViewChild('ownerWorkingHoursForm') private ownerWorkingHoursForm: WorkingHoursComponent;
  @ViewChild('organisationWorkingHoursForm') private organisationWorkingHoursForm: WorkingHoursComponent;

  initForm() {
    this.registerForm = this.formBuilder.group({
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
      organisationCategories: ['', Validators.required]
    });
  }

  public getOwnerWorkingHours() {
    return this.ownerWorkingHoursForm.getWorkingHours();
  }

  public getOrganisationWorkingHours() {
    return this.organisationWorkingHoursForm.getWorkingHours();
  }

  get formControls() {
    return this.registerForm.controls;
  }

  public preSubmit() {
    this.submit = true;
    this.registerForm.markAllAsTouched();
    this.ownerWorkingHoursForm.preSubmit();
    this.organisationWorkingHoursForm.preSubmit();
  }

  public canSubmit() {
    return !this.registerForm.invalid && this.ownerWorkingHoursForm.canSubmit() && this.organisationWorkingHoursForm.canSubmit();
  }

  public getControls() {
    return this.registerForm.controls;
  }
}
