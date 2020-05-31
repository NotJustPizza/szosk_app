import { Component, OnInit } from '@angular/core';
import { APP_ROUTES } from 'src/app/main/routes-config/routes-config';
import { FormBuilder, Validators } from '@angular/forms';
import { AlertService } from 'src/app/shared/services/alert.service';
import { Router } from '@angular/router';
import { autoCloseOptions } from 'src/app/shared/models/alert/alert-options';
import { StudentsService } from '../../services/students.service';
import { GroupsService } from '../../services/groups.service';
import { AddGroup } from '../../models/add-group';
import { NgSelectStudent } from '../../models/ng-select-student';
import { BaseAddPage } from 'src/app/shared/components/add-page/base-add-page';

@Component({
  selector: 'app-add-group',
  templateUrl: './add-group.component.html',
  styleUrls: ['./add-group.component.scss']
})
export class AddGroupComponent extends BaseAddPage implements OnInit {
  public students;

  constructor(
    private formBuilder: FormBuilder,
    private alertService: AlertService,
    private router: Router,
    private groupsService: GroupsService,
    private studentsService: StudentsService
  ) { super(); }

  ngOnInit() {
    this.initForm();
  }

  protected initForm() {
    this.addForm = this.formBuilder.group({
      name: ['', [Validators.required, Validators.minLength(3)]],
      students: ['']
    });
    this.students = this.studentsService.getAll().map(x => new NgSelectStudent(x));
  }

  public onSubmit() {
    if (!this.isValidForm()) { return; }

    const group: AddGroup = {
      name: this.formControls.name.value,
      students: this.formControls.students.value
    };

    this.loading = true;
    let result = this.groupsService.add(group);

    if (result) {
      this.alertService.success('Zapisano grupę', autoCloseOptions);
      this.router.navigate(['/' + APP_ROUTES.studentsGroups]);
    } else {
      this.alertService.error('Nie udało się zapisać', autoCloseOptions);
      this.loading = false;
    }
  }
}
