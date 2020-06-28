import {Component, ViewChild} from '@angular/core';
import {FormBuilder, FormControl, FormGroup, Validators} from '@angular/forms';
import {OrganisationService} from '../../../../../auth/services/organisation.service';
import {UsersService} from '../../../../services/users/users.service';
import {CategoriesService} from '../../../../services/categories/categories.service';
import {CalendarService} from '../../../../services/calendar-service';
import {ValidateIRN} from '../../../validation/validators/irn-validator';
import {WorkingHoursComponent} from '../working-hours/working-hours.component';
import {WorkingHours} from '../../../../models/users/working-hours';

@Component({
  selector: 'app-employee-register',
  templateUrl: './employee-register.component.html',
  styleUrls: ['./employee-register.component.scss']
})
export class EmployeeRegisterComponent {
  public registerForm: FormGroup;
  public submit = false;
  private organisations = [];
  private instructorCheckboxDisabled = false;
  public instructorCheckbox = false;
  private voivodeships;
  private workingHoursFormName = 'employee';
  private organisationCategories;

  constructor(
    protected formBuilder: FormBuilder,
    protected organisationService: OrganisationService,
    protected usersService: UsersService,
    protected categoriesService: CategoriesService,
    protected calendarService: CalendarService,
  ) {
    this.initForm();
    this.organisationService.getOrganisations().subscribe(organisations => {
      this.organisations = organisations;
    });
    this.voivodeships = this.usersService.getVoivodeships();
  }

  @ViewChild(WorkingHoursComponent) private workingHoursForm: WorkingHoursComponent;

  initForm() {
    this.registerForm = this.formBuilder.group({
      instructorCheckboxControl: [this.instructorCheckbox],
      organisation: ['', Validators.required],
      position: ['', [Validators.required, Validators.minLength(2)]],
      instructorNumber: [''],
      instructorCategories: [''],
    });
    this.formControls.instructorCategories.setValue(null);
  }

  get formControls() {
    return this.registerForm.controls;
  }

  public disableInstructorCheckbox() {
    this.instructorCheckboxDisabled = true;
  }

  public setInstructorCheckboxControl() {
    this.onInstructorCheckboxChange();
  }

  onInstructorCheckboxChange() {
    this.instructorCheckbox = !this.instructorCheckbox;
    if (this.instructorCheckbox) {
      this.formControls.instructorNumber.setValidators([Validators.required, ValidateIRN]);
      this.formControls.instructorNumber.updateValueAndValidity();
      this.formControls.instructorCategories.setValidators([Validators.required]);
      this.formControls.instructorCategories.updateValueAndValidity();
    } else {
      this.formControls.instructorNumber.clearValidators();
      this.formControls.instructorNumber.updateValueAndValidity();
      this.formControls.instructorCategories.clearValidators();
      this.formControls.instructorCategories.updateValueAndValidity();
    }
  }

  public isOrganisationSelected(): Boolean {
    const selectedOrganisation = this.formControls.organisation.value;
    return selectedOrganisation !== '' && selectedOrganisation !== null;
  }

  public onOrganisationChange(organisation) {
    const selectedOrganisation = this.formControls.organisation.value;
    this.categoriesService.getCategoriesFromOrganisation(selectedOrganisation).subscribe( organisationCategories => {
      this.organisationCategories = organisationCategories;
    });
    this.formControls.instructorCategories.setValue(null);
  }

  public getEmployeeWorkingHours() {
    return this.workingHoursForm.getWorkingHours();
  }

  public initEmployeeWorkingHours(workingHours: WorkingHours[]) {
    this.workingHoursForm.initWorkingHours(workingHours);
  }

  public preSubmit() {
    this.submit = true;
    this.registerForm.markAllAsTouched();
    this.workingHoursForm.preSubmit();
  }

  public canSubmit() {
    return !this.registerForm.invalid && this.workingHoursForm.canSubmit();
  }

  public getControls() {
    return this.registerForm.controls;
  }
}
