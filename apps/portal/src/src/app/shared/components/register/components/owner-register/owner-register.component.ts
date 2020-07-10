import {Component, ViewChild} from '@angular/core';
import {FormBuilder, FormGroup, Validators} from '@angular/forms';
import {ValidatePhone} from '../../../validation/validators/phone-validator';
import {ValidateEmail} from '../../../validation/validators/email-validator';
import {ValidateNip} from '../../../validation/validators/nip-validator';
import {OrganisationService} from '../../../../../auth/services/organisation.service';
import {UsersService} from '../../../../services/users/users.service';
import {CategoriesService} from '../../../../services/categories/categories.service';
import {CalendarService} from '../../../../services/calendar-service';
import {WorkingHoursComponent} from '../working-hours/working-hours.component';
import {UserLocationComponent} from '../user-location/user-location.component';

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
  private organisationWorkingHoursFormName = 'organisation';
  private organisationLocationFormName = 'organisationLocation';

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

  @ViewChild('organisationWorkingHoursForm') private organisationWorkingHoursForm: WorkingHoursComponent;
  @ViewChild('organisationLocationForm') private organisationLocationForm: UserLocationComponent;

  initForm() {
    this.registerForm = this.formBuilder.group({
      organisationEmail: ['', [Validators.required, ValidateEmail]],
      organisationPhone: ['', [Validators.required, ValidatePhone]],
      organisationNip: ['', [Validators.required, ValidateNip]],
      organisationName: ['', [Validators.required, Validators.minLength(2)]],
      defaultBilling: ['', [Validators.required, Validators.min(1), Validators.max(10000)]],
      organisationCategories: ['', Validators.required]
    });
  }

  public getOrganisationWorkingHours() {
    return this.organisationWorkingHoursForm.getWorkingHours();
  }

  public getOrganisationLocation() {
    return this.organisationLocationForm.getLocation();
  }

  get formControls() {
    return this.registerForm.controls;
  }

  public preSubmit() {
    this.submit = true;
    this.registerForm.markAllAsTouched();
    this.organisationWorkingHoursForm.preSubmit();
    this.organisationLocationForm.preSubmit();
  }

  public canSubmit() {
    return !this.registerForm.invalid && this.organisationWorkingHoursForm.canSubmit() && this.organisationLocationForm.canSubmit();
  }

  public getControls() {
    return this.registerForm.controls;
  }
}
