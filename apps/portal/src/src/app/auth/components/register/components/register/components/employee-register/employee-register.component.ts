import { Component } from '@angular/core';
import {FormBuilder, FormControl, FormGroup, Validators} from '@angular/forms';
import {OrganisationService} from '../../../../../../services/organisation.service';
import {UsersService} from '../../../../../../../shared/services/users/users.service';
import {CategoriesService} from '../../../../../../../shared/services/categories/categories.service';
import {CalendarService} from '../../../../../../../shared/services/calendar-service';
import {ValidateIRN} from '../../../../../../../shared/components/validation/validators/irn-validator';

@Component({
  selector: 'app-employee-register',
  templateUrl: './employee-register.component.html',
  styleUrls: ['./employee-register.component.scss']
})
export class EmployeeRegisterComponent {
  public registerForm: FormGroup;
  public submit = false;
  private organisations = [];
  public instructorCheckbox = false;
  private voivodeships;
  private days;
  private organisationCategories;
  public nondefaultEmployeeWorkingHours = false;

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
    this.days = this.calendarService.getPossibleDays();
  }

  initForm() {
    this.registerForm = this.formBuilder.group({
      employeeWorkingHoursFrom: ['08:00', Validators.required],
      employeeWorkingHoursTo: ['16:00', Validators.required],
      employeeWorkingDays: [['1', '2', '3', '4', '5'], Validators.required],
      organisation: ['', Validators.required],
      position: ['', [Validators.required, Validators.minLength(2)]],
      instructorNumber: [''],
      instructorCategories: [''],
    });
    this.formControls.instructorCategories.setValue(null);
    this.onWorkingDaysChange('employee', ['1', '2', '3', '4', '5']);
  }


  get formControls() {
    return this.registerForm.controls;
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

  areEmployeeHoursCorrect(): Boolean {
    return this.calendarService.areFormWorkingHoursCorrect('employee',
      this.nondefaultEmployeeWorkingHours, this.formControls);
  }

  public isOrganisationSelected(): Boolean {
    const selectedOrganisation = this.formControls.organisation.value;
    return selectedOrganisation !== '' && selectedOrganisation !== null;
  }

  public onOrganisationChange() {
    const selectedOrganisation = this.formControls.organisation.value;
    /* TO DO when categories endpoint won't require token
    this.categoriesService.getCategoriesFromOrganisation(selectedOrganisation).subscribe( organisationCategories => {
      this.organisationCategories = organisationCategories;
    });
    Then replace the line below with this */
    this.organisationCategories = this.categoriesService.getPossibleCategories();
    this.formControls.instructorCategories.setValue(null);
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
    return !this.registerForm.invalid && this.areEmployeeHoursCorrect();
  }

  public getControls() {
    return this.registerForm.controls;
  }
}
