import { Component, OnInit } from '@angular/core';
import {
  FormGroup,
  FormBuilder,
  Validators
} from '@angular/forms';
import { CoursesService } from '../../services/courses.service';
import { AlertService } from 'src/app/shared/services/alert.service';
import { Router, ActivatedRoute } from '@angular/router';
import { BaseCourse } from '../../models/base-course';
import { autoCloseOptions } from 'src/app/shared/models/alert/alert-options';
import { Course } from '../../models/course';
import { APP_ROUTES } from 'src/app/main/routes-config/routes-config';

@Component({
  selector: 'app-add-course',
  templateUrl: './add-edit-course.component.html',
  styleUrls: ['./add-edit-course.component.scss'],
})
export class AddEditCourseComponent implements OnInit {
  public addForm: FormGroup;
  public submit = false;
  public loading = false;
  public APP_ROUTES = APP_ROUTES;
  public editedCourse: Course;

  paymentTypes: Array<any> = [
    { name: 'Zaliczka i raty', value: 'prepayments-installments', checked: false },
    { name: 'Tylko raty', value: 'installments', checked: false },
    { name: 'Całość', value: 'whole', checked: false },
  ];

  conductingWays: Array<any> = [
    { name: 'Zdalnie', value: 'remote', checked: false },
    { name: 'Na miejscu', value: 'on-site', checked: false },
  ];

  constructor(
    private formBuilder: FormBuilder,
    private coursesService: CoursesService,
    private alertService: AlertService,
    private router: Router,
    private route: ActivatedRoute
  ) {}

  ngOnInit() {
    const courseId = +this.route.snapshot.paramMap.get('id');
    this.editedCourse = this.coursesService.getCourse(courseId);
    this.initForm();

    if (this.isEditPage()) {
      this.initCheckboxValues(this.paymentTypes, this.editedCourse.paymentTypes);
      this.initCheckboxValues(this.conductingWays, this.editedCourse.conductingWays);
    }
  }

  private initForm() {
    const category = this.editedCourse?.category || '';
    const instructor = this.editedCourse?.instructor || '';
    const availability =
      this.editedCourse?.availability === false ? false : true;
    const conductingWays = this.editedCourse?.conductingWays || 'Na miejscu';
    const meetingDates = this.editedCourse?.meetingDates || '';
    const paymentAmount = this.editedCourse?.paymentAmount || '';
    const paymentTypes = this.editedCourse?.paymentTypes || [];

    this.addForm = this.formBuilder.group({
      category: [category, [Validators.required]],
      instructor: [instructor, Validators.required],
      availability: [availability],
      conductingWays: this.formBuilder.array(paymentTypes, [Validators.required]),
      meetingDates: [meetingDates, Validators.required],
      paymentAmount: [paymentAmount, Validators.required],
      paymentTypes: this.formBuilder.array(paymentTypes, [Validators.required]),
    });
  }

  private initCheckboxValues(control, editedCourseControlValue) {
    const checkboxes = control.filter((x) =>
      editedCourseControlValue.includes(x.value)
    );
    for (const checkbox of checkboxes) {
      checkbox.checked = true;
    }
  }

  private isEditPage() {
    return this.editedCourse;
  }

  public onCheckboxChange(e, control, controlName) {
    control.find((x) => x.value === e.target.value).checked =
      e.target.checked;
    const selectedValues =
    control.filter((x) => x.checked).map(x => x.value) || [];
    this.addForm.setControl(
      controlName,
      this.formBuilder.array(selectedValues, [Validators.required])
    );
  }

  public get formControls() {
    return this.addForm.controls;
  }

  public onSubmit() {
    this.submit = true;
    this.addForm.markAllAsTouched();
    if (this.addForm.invalid) {
      return;
    }
    const course: BaseCourse = {
      conductingWays: this.formControls.conductingWays.value,
      availability: this.formControls.availability.value,
      category: this.formControls.category.value,
      instructor: this.formControls.instructor.value,
      meetingDates: this.formControls.meetingDates.value,
      paymentAmount: this.formControls.paymentAmount.value,
      paymentTypes: this.formControls.paymentTypes.value,
    };

    this.loading = true;
    let result = false;
    debugger;
    if (this.isEditPage()) {
      const editedCourse = course as Course;
      editedCourse.id = this.editedCourse.id;
      editedCourse.isAlreadyBought = this.editedCourse.isAlreadyBought;
      result = this.coursesService.editCourse(editedCourse);
    } else {
      result = this.coursesService.addCourse(course);
    }

    if (result) {
      this.alertService.success('Zapisano kurs', autoCloseOptions);
      this.router.navigate(['/' + APP_ROUTES.courses]);
    } else {
      this.alertService.error('Nie udało się zapisać', autoCloseOptions);
      this.loading = false;
    }
  }
}
