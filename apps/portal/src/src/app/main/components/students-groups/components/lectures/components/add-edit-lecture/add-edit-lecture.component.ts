import { Component, OnInit } from '@angular/core';
import { BaseAddPage } from 'src/app/shared/components/add-page/base-add-page';
import { FormBuilder, Validators } from '@angular/forms';
import { AlertService } from 'src/app/shared/services/alert.service';
import { Router, ActivatedRoute } from '@angular/router';
import { autoCloseOptions } from 'src/app/shared/models/alert/alert-options';
import {StudentGroupsService} from '../../../../../../../shared/services/student-groups/student-groups.service';
import {LectureGroup} from '../../../../../../../shared/models/student-groups/lecture-group';
import {LecturesService} from '../../../../../../../shared/services/lectures/lectures.service';
import {Lecture} from '../../../../../../../shared/models/lectures/lecture';
import {APP_ROUTES} from '../../../../../../routes-config/routes-config';
import {ApiResponseHandlingService} from '../../../../../../../shared/services/api-response-handling.service';
import {CalendarService} from '../../../../../../../shared/services/calendar-service';
import {UsersService} from '../../../../../../../shared/services/users/users.service';
import {User as AuthUser} from '../../../../../../../auth/models/user';
import {LectureTopic} from '../../../../../../../shared/models/lectures/lecture-topic';
import {DrivesService} from '../../../../../../../shared/services/drives/drives.service';

@Component({
  selector: 'app-add-edit-lecture',
  templateUrl: './add-edit-lecture.component.html',
  styleUrls: ['./add-edit-lecture.component.scss']
})
export class AddEditLectureComponent extends BaseAddPage implements OnInit {
  public states = [
    'Zaplanowane',
    'Niezaplanowane',
    'Zrealizowane'
  ];

  private groupId;
  private currentUser: AuthUser;
  private group: LectureGroup;
  private lectureTopics: LectureTopic[];
  private editedLecture: Lecture;
  private allInstructorsSelect;

  public responseErrorMessage = '';
  constructor(
    private formBuilder: FormBuilder,
    private alertService: AlertService,
    private router: Router,
    private route: ActivatedRoute,
    private groupsService: StudentGroupsService,
    private lectureService: LecturesService,
    private calendarService: CalendarService,
    private drivesService: DrivesService,
    private usersService: UsersService,
    private apiResponseHandlingService: ApiResponseHandlingService,
  ) { super(); }

  ngOnInit() {
    this.usersService.getActiveUser().subscribe((user) => {
      this.currentUser = user;
    });

    this.drivesService.getInstructors().subscribe(instructors => {
      this.allInstructorsSelect = instructors.map((i: any) => { i.fullName = i.name + ' ' + i.surname; return i; });
      const instructorProfileId = instructors.find(i => i.id === this.currentUser.id).id;

      if (!this.formControls.instructor.value && instructorProfileId) {
        this.formControls.instructor.setValue(instructorProfileId);
      }
    });

    const lectureId = this.route.snapshot.paramMap.get('id');

    if (lectureId) {
      this.lectureService.getLectureById(lectureId).subscribe(lecture => {
        this.editedLecture = lecture;
        this.groupId = lecture.groupId;
        this.initGroup();
        this.populateControls();
      });
    } else {
      this.groupId = this.route.snapshot.paramMap.get('groupId');
      this.initGroup();
    }

    this.initForm();
  }

  private initLectureTopics() {
    this.lectureService.getLectureTopics(this.group.categoryId).subscribe(topics => {
      this.lectureTopics = topics;
    });
  }

  private initGroup() {
    this.groupsService.getLectureGroupById(this.groupId).subscribe(group => {
        this.group = group;
        this.initLectureTopics();
    });
  }

  private isEditPage() {
    return this.editedLecture;
  }

  public selectState(state: String) {
    this.formControls.state.setValue(state);
  }

  protected initForm() {
    const name = this.editedLecture?.name || '';
    const startDate = this.editedLecture?.startDate.toLocaleDateString() || '';
    const endDate = this.editedLecture?.endDate.toLocaleDateString() || '';

    this.addForm = this.formBuilder.group({
      name: [name, [Validators.required, Validators.minLength(3)]],
      startDate: [startDate, Validators.required],
      endDate: [endDate, Validators.required],
      instructor: ['', Validators.required],
      isFinalized: [false],
    });
  }

  public areDatesCorrect() {
    const startDate = new Date(this.formControls['startDate'].value);
    const endDate = new Date(this.formControls['endDate'].value);
    return startDate < endDate;
  }

  private populateControls() {
    this.formControls.name.setValue(this.editedLecture.name);
    this.formControls.startDate.setValue(this.calendarService.localDateToISOString(this.editedLecture.startDate));
    this.formControls.endDate.setValue(this.calendarService.localDateToISOString(this.editedLecture.endDate));
    this.formControls.instructor.setValue(this.editedLecture.instructorId);
    this.formControls.isFinalized.setValue(this.editedLecture.isFinalized);
  }

  public onSubmit() {
    if (!this.isValidForm() || !this.areDatesCorrect()) { return; }
    const lecture = new Lecture(this.editedLecture?.id,
      this.formControls.name.value,
      this.editedLecture?.groupId || this.groupId,
      this.formControls.instructor.value,
      this.editedLecture?.attendantIds,
      this.calendarService.ISOtoLocalDate(this.formControls['startDate'].value),
      this.calendarService.ISOtoLocalDate(this.formControls['endDate'].value),
      this.formControls.isFinalized.value);
    this.loading = true;

    if (this.isEditPage()) {
      this.lectureService.updateLecture(lecture).subscribe(result => {
        this.alertService.success('Zapisano zajęcia', autoCloseOptions);
        this.router.navigate(['/' + APP_ROUTES.lectures + `/${this.groupId}`]);
      }, error => {
        this.responseErrorMessage = this.apiResponseHandlingService.getErrorMessage(error.error);
        this.loading = false;
      });
    } else {
      this.lectureService.createLecture(lecture).subscribe(result => {
        this.alertService.success('Zapisano zajęcia', autoCloseOptions);
        this.router.navigate(['/' + APP_ROUTES.lectures + `/${this.groupId}`]);
      }, error => {
        this.responseErrorMessage = this.apiResponseHandlingService.getErrorMessage(error.error);
        this.loading = false;
      });
    }
  }
}
