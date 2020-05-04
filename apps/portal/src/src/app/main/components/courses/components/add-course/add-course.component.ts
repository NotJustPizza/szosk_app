import { Component, OnInit } from '@angular/core';
import { FormGroup, FormBuilder, Validators, FormControl, FormArray } from '@angular/forms';
import { CoursesService } from '../../services/courses.service';
import { AlertService } from 'src/app/shared/services/alert.service';
import { Router, ActivatedRoute } from '@angular/router';
import { APP_ROUTES } from 'src/app/config';
import { BaseCourse } from '../../models/base-course';
import { autoCloseOptions } from 'src/app/shared/models/alert/alert-options';
import { Course } from '../../models/course';

@Component({
  selector: 'app-add-course',
  templateUrl: './add-course.component.html',
  styleUrls: ['./add-course.component.scss']
})
export class AddCourseComponent implements OnInit {
  public addForm: FormGroup;
  public submit = false;
  public loading = false;
  public APP_ROUTES = APP_ROUTES;
  public courseId: number;
  paymentTypes: Array<any> = [
    { name: 'Zaliczka i raty', value: 'zaliczka i raty', checked: false },
    { name: 'Tylko raty', value: 'tylko raty', checked: false},
    { name: 'Całość', value: 'całość', checked: false },
  ];

  constructor(
    private formBuilder: FormBuilder,
    private coursesService: CoursesService,
    private alertService: AlertService,
    private router: Router,
    private route: ActivatedRoute) { }

  ngOnInit() {
    this.courseId = +this.route.snapshot.paramMap.get('id');
    const course = this.coursesService.getCourse(this.courseId);
    debugger;
    const category = course?.category || '';
    const instructor = course?.instructor || '';
    const availability = course?.availability == false ? false : true;
    const conductingWay = course?.conductingWay || 'Na miejscu';
    const meetingDates = course?.meetingDates || '';
    const paymentAmount = course?.paymentAmount || '';
    const paymentTypes = course?.paymentTypes || [];

    this.addForm = this.formBuilder.group({
      category: [category, [Validators.required]],
      instructor: [instructor, Validators.required],
      availability: [availability],
      conductingWay: [conductingWay, Validators.required],
      meetingDates: [meetingDates, Validators.required],
      paymentAmount: [paymentAmount, Validators.required],
      paymentTypes: this.formBuilder.array(paymentTypes, [Validators.required])
    });

    if(this.courseId) {
      let coursePaymentTypes = this.paymentTypes.filter(x =>  course.paymentTypes.includes(x.name));
      for(const type of coursePaymentTypes) {
        type.checked = true;
      }
    }

  }

  onCheckboxChange(e) {
    const checkArray: FormArray = this.addForm.get('paymentTypes') as FormArray;
    if (e.target.checked) {
      this.paymentTypes.find(x => x.value === e.target.value).checked = true;
      checkArray.push(new FormControl(e.target.value));
    } else {
      this.paymentTypes.find(x => x.value === e.target.value).checked = false;
      let i: number = 0;
      checkArray.controls.forEach((item: FormControl) => {
        if (item.value == e.target.value) {
          checkArray.removeAt(i);
          return;
        }
        i++;
      });
    }
    const types = this.paymentTypes.filter(x => x.checked) || [];
    this.addForm.setControl('paymentTypes', this.formBuilder.array(types, [Validators.required]));
  }

  get formControls() {
    return this.addForm.controls;
  }

  onSubmit() {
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
      paymentTypes: this.paymentTypes.filter(x => x.checked).map(x => x.name)
    };

    this.loading = true;
    let result = false;
    if(this.courseId) {
      let editCourse = course as Course;
      editCourse.id = this.courseId;
      result = this.coursesService.editCourse(editCourse);
    }
    else {
      result = this.coursesService.addCourse(course);
    }
    this.loading = false;
    debugger;
    if(result) {
      this.alertService.success("Zapisano kurs", autoCloseOptions);
    }
    else {
      this.alertService.error("Nie udało się zapisać", autoCloseOptions);
    }
    this.router.navigate(['/' + APP_ROUTES.courses]);
    this.loading = false;
  }
}
