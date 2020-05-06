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
    { name: 'Zaliczka i raty', value: 'zaliczka i raty', checked: false },
    { name: 'Tylko raty', value: 'tylko raty', checked: false },
    { name: 'Całość', value: 'całość', checked: false },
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
      this.checkCoursePaymentTypes();
    }
  }

  private initForm() {
    const category = this.editedCourse?.category || '';
    const instructor = this.editedCourse?.instructor || '';
    const availability =
      this.editedCourse?.availability === false ? false : true;
    const conductingWay = this.editedCourse?.conductingWay || 'Na miejscu';
    const meetingDates = this.editedCourse?.meetingDates || '';
    const paymentAmount = this.editedCourse?.paymentAmount || '';
    const paymentTypes = this.editedCourse?.paymentTypes || [];

    this.addForm = this.formBuilder.group({
      category: [category, [Validators.required]],
      instructor: [instructor, Validators.required],
      availability: [availability],
      conductingWay: [conductingWay, Validators.required],
      meetingDates: [meetingDates, Validators.required],
      paymentAmount: [paymentAmount, Validators.required],
      paymentTypes: this.formBuilder.array(paymentTypes, [Validators.required]),
    });
  }

  private checkCoursePaymentTypes() {
    const coursePaymentTypes = this.paymentTypes.filter((x) =>
      this.editedCourse.paymentTypes.includes(x.name)
    );
    for (const type of coursePaymentTypes) {
      type.checked = true;
    }
  }

  private isEditPage() {
    return this.editedCourse;
  }

  public onPaymentTypeCheckboxChange(e) {
    this.paymentTypes.find((x) => x.value === e.target.value).checked =
      e.target.checked;
    const selectedPaymentTypes =
      this.paymentTypes.filter((x) => x.checked).map(x => x.name) || [];

    this.addForm.setControl(
      'paymentTypes',
      this.formBuilder.array(selectedPaymentTypes, [Validators.required])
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
      conductingWay: this.formControls.conductingWay.value,
      availability: this.formControls.availability.value,
      category: this.formControls.category.value,
      instructor: this.formControls.instructor.value,
      meetingDates: this.formControls.meetingDates.value,
      paymentAmount: this.formControls.paymentAmount.value,
      paymentTypes: this.formControls.paymentTypes.value,
    };

    this.loading = true;
    let result = false;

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
