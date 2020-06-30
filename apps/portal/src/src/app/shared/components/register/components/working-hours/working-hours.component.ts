import {Component, Input, OnInit} from '@angular/core';
import {FormBuilder, FormControl, FormGroup, Validators} from '@angular/forms';
import {UsersService} from '../../../../services/users/users.service';
import {CalendarService} from '../../../../services/calendar-service';
import {WorkingHours} from '../../../../models/users/working-hours';

@Component({
  selector: 'app-working-hours',
  templateUrl: './working-hours.component.html',
  styleUrls: ['./working-hours.component.scss']
})
export class WorkingHoursComponent implements OnInit {
  @Input() formName;
  public workingHoursForm: FormGroup;
  public submit = false;
  private days;

  constructor(
    protected formBuilder: FormBuilder,
    protected usersService: UsersService,
    protected calendarService: CalendarService,
  ) {
    this.days = this.calendarService.getPossibleDays();
  }

  ngOnInit() {
    this.initForm();
    this.onWorkingDaysChange();
  }

  public nondefaultWorkingHours() {
    return this.formControls[`${this.formName}nondefaultWorkingHoursCheckbox`].value;
  }

  public nondefaultWorkingHoursChange(val) {
    const control = this.formControls[`${this.formName}nondefaultWorkingHoursCheckbox`];
    control.setValue(val);
  }

  initForm() {
    this.workingHoursForm = this.formBuilder.group({});
    this.workingHoursForm.addControl(`${this.formName}nondefaultWorkingHoursCheckbox`, new FormControl(false));
    this.workingHoursForm.addControl(`${this.formName}workingHoursFrom`, new FormControl('08:00', Validators.required));
    this.workingHoursForm.addControl(`${this.formName}workingHoursTo`, new FormControl('16:00', Validators.required));
    this.workingHoursForm.addControl(`${this.formName}workingDays`, new FormControl(['1', '2', '3', '4', '5'], Validators.required));
  }

  public onWorkingDaysChange() {
    this.addAndRemoveControls();
  }

  private addAndRemoveControls() {
    const days = this.formControls[`${this.formName}workingDays`].value;
    for (let i = 0; i < 7; i++) {
      const dayControlExists = this.workingHoursForm.get(`${this.formName}workingHoursFrom${i}`);
      if (dayControlExists && !days.includes(i.toString())) {
        this.workingHoursForm.removeControl(`${this.formName}workingHoursFrom${i}`);
        this.workingHoursForm.removeControl(`${this.formName}workingHoursTo${i}`);
      }
      if (!dayControlExists && days.includes(i.toString())) {
        this.workingHoursForm.addControl((`${this.formName}workingHoursFrom${i}`), new FormControl('08:00', Validators.required));
        this.workingHoursForm.addControl((`${this.formName}workingHoursTo${i}`), new FormControl('16:00', Validators.required));
      }
    }
  }

  public areHoursCorrect(): Boolean {
    if (this.nondefaultWorkingHours()) {
      for (const day of this.formControls[`${this.formName}workingDays`].value) {
        const time1 = this.formControls[`${this.formName}workingHoursFrom${day}`].value;
        const time2 = this.formControls[`${this.formName}workingHoursTo${day}`].value;
        if (!this.calendarService.areTimesFollowing(time1, time2)) {
          return false;
        }
      }
    } else {
      const time1 = this.formControls[`${this.formName}workingHoursFrom`].value;
      const time2 = this.formControls[`${this.formName}workingHoursTo`].value;
      return this.calendarService.areTimesFollowing(time1, time2);
    }
    return true;
  }

  public getWorkingHours() {
    const workingHours: WorkingHours[] = [];
    if (this.nondefaultWorkingHours()) {
      for (const day of this.formControls[`${this.formName}workingDays`].value) {
        const from = this.formControls[`${this.formName}workingHoursFrom${day}`].value;
        const to = this.formControls[`${this.formName}workingHoursTo${day}`].value;
        workingHours.push(new WorkingHours(day, from, to));
      }
    } else {
      for (let i = 1; i < 6; i++) {
        const from = this.formControls[`${this.formName}workingHoursFrom`].value;
        const to = this.formControls[`${this.formName}workingHoursTo`].value;
        workingHours.push(new WorkingHours(i, from, to));
      }
    }
    return workingHours;
  }

  public initWorkingHours(workingHours: WorkingHours[]) {
    if (workingHours.length > 0) {
      this.formControls[`${this.formName}nondefaultWorkingHoursCheckbox`].setValue(true);
      this.formControls[`${this.formName}workingDays`].setValue([]);
      for (const day of workingHours) {
        const days = this.formControls[`${this.formName}workingDays`].value;
        days.push(day.day.toString());
        this.formControls[`${this.formName}workingDays`].setValue(days);
        this.addAndRemoveControls();
        this.formControls[`${this.formName}workingHoursFrom${day.day}`].setValue(day.startTime);
        this.formControls[`${this.formName}workingHoursTo${day.day}`].setValue(day.endTime);
      }
    } else {
      this.formControls[`${this.formName}workingDays`].setValue(['1', '2', '3', '4', '5']);
    }
  }

  get formControls() {
    return this.workingHoursForm.controls;
  }

  public preSubmit() {
    this.submit = true;
    this.workingHoursForm.markAllAsTouched();
  }

  public canSubmit() {
    return !this.workingHoursForm.invalid && this.areHoursCorrect();
  }

  public getControls() {
    return this.workingHoursForm.controls;
  }
}
