import { Component, OnInit } from '@angular/core';
import { APP_ROUTES } from 'src/app/main/routes-config/routes-config';
import { FormGroup, FormBuilder, Validators } from '@angular/forms';
import { AlertService } from 'src/app/shared/services/alert.service';
import { Router } from '@angular/router';
import { StudentsGroupsService } from '../../services/students-groups.service';
import { Group } from '../../models/group';
import { BaseGroup } from '../../models/BaseGroup';
import { autoCloseOptions } from 'src/app/shared/models/alert/alert-options';
import { StudentsService } from '../../services/students.service';

@Component({
  selector: 'app-add-group',
  templateUrl: './add-group.component.html',
  styleUrls: ['./add-group.component.scss']
})
export class AddGroupComponent implements OnInit {
  public APP_ROUTES = APP_ROUTES;
  public addForm: FormGroup;
  public submit = false;
  public loading = false;
  public students;

  constructor(
    private formBuilder: FormBuilder,
    private alertService: AlertService,
    private router: Router,
    private groupsService: StudentsGroupsService,
    private studentsService: StudentsService
  ) {}

  ngOnInit() {
    this.initForm();
  }

  private initForm() {
    this.addForm = this.formBuilder.group({
      name: ['', [Validators.required, Validators.minLength(3)]],
      students: ['']
    });
    this.students = this.studentsService.getSimpleStudents();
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

    const group: BaseGroup = {
      name: this.formControls.name.value,
      students: this.formControls.students.value
    };

    this.loading = true;
    let result = this.groupsService.addGroup(group);

    if (result) {
      this.alertService.success('Zapisano grupę', autoCloseOptions);
      this.router.navigate(['/' + APP_ROUTES.studentsGroups]);
    } else {
      this.alertService.error('Nie udało się zapisać', autoCloseOptions);
      this.loading = false;
    }
  }
}
