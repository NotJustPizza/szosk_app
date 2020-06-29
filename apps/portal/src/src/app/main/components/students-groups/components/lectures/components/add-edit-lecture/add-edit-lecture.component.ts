import { Component, OnInit } from '@angular/core';
import { BaseAddPage } from 'src/app/shared/components/add-page/base-add-page';
import { FormBuilder, Validators } from '@angular/forms';
import { AlertService } from 'src/app/shared/services/alert.service';
import { Router, ActivatedRoute } from '@angular/router';
import { StudentsGroupModel } from '../../../../models/students-group-model';
import { LectureService } from '../../services/lecture.service';
import { Lecture } from '../../models/lecture';
import { autoCloseOptions } from 'src/app/shared/models/alert/alert-options';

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

  private editedLecture: Lecture;

  constructor(
    private formBuilder: FormBuilder,
    private alertService: AlertService,
    private router: Router,
    private route: ActivatedRoute,
    private lectureService: LectureService
  ) { super(); }

  ngOnInit() {
    const lectureId = +this.route.snapshot.paramMap.get('id');
    if(lectureId) {
      this.editedLecture = this.lectureService.getById(lectureId);
    }
    this.initForm();
  }

  private isEditPage() {
    return this.editedLecture;
  }

  public selectState(state: String) {
    this.formControls.state.setValue(state);
  }

  protected initForm() {
    const name = this.editedLecture?.name || '';
    const state = this.editedLecture?.state || this.states[0];
    const startDate = this.editedLecture?.startDate.toLocaleDateString() || '';
    const endDate = this.editedLecture?.endDate.toLocaleDateString() || '';
    const note = this.editedLecture?.note || '';

    this.addForm = this.formBuilder.group({
      name: [name, [Validators.required, Validators.minLength(3)]],
      state: [state, [Validators.required]],
      startDate: [startDate, [Validators.required]],
      endDate: [endDate, Validators.required],
      note: [note],
    });
  }

  public onSubmit() {
    if (!this.isValidForm()) { return; }
    let result: boolean;
    const lecture: Lecture = {
      id: 0,
      name: this.formControls.name.value,
      startDate: new Date(this.formControls.startDate.value),
      endDate: new Date(this.formControls.endDate.value),
      note: this.formControls.note.value,
      state: this.formControls.state.value,
    };
    this.loading = true;

    if (this.isEditPage()) {
      lecture.id = this.editedLecture.id;
      result = this.lectureService.editLecture(lecture);
    } else {
      result = this.lectureService.addLecture(lecture);
    }

    if (result) {
      this.alertService.success('Zapisano zajęcia', autoCloseOptions);
      this.router.navigate(['/' + this.APP_ROUTES.lectures]);
    } else {
      this.alertService.error('Nie udało się zapisać', autoCloseOptions);
      this.loading = false;
    }
  }
}
