import { Component, OnInit } from '@angular/core';
import { APP_ROUTES } from 'src/app/main/routes-config/routes-config';
import { FormBuilder, Validators } from '@angular/forms';
import { AlertService } from 'src/app/shared/services/alert.service';
import { Router, ActivatedRoute } from '@angular/router';
import { BaseAddPage } from 'src/app/shared/components/add-page/base-add-page';
import { Student } from '../../models/student';
import {StudentRegisterModel} from "../../../../../auth/models/student-register-model";
import {UsersService} from "../../../../../shared/services/users/users.service";

@Component({
  selector: 'app-add-edit-student',
  templateUrl: 'add-edit-student.component.html',
  styleUrls: ['add-edit-student.component.scss']
})
export class AddEditStudentComponent extends BaseAddPage implements OnInit {
  private editedStudent: StudentRegisterModel;
  public loading = false;
  public submit = false;
  public invalidCredentials = false;
  public APP_ROUTES = APP_ROUTES;
  voivodeships = this.usersService.getVoivodeships();
  public responseErrorMessage = '';
  constructor(
    private formBuilder: FormBuilder,
    private alertService: AlertService,
    private usersService: UsersService,
    private router: Router,
    private route: ActivatedRoute
  ) { super(); }

  ngOnInit() {

    this.initForm();
    const studentId = +this.route.snapshot.paramMap.get('id');
    if (studentId) {
      this.editedStudent = null;
    }
    this.initForm();

  }

  private isEditPage() {
    return this.editedStudent;
  }


  protected initForm() {
    // to do
  }



  public onSubmit() {
    // to do
  }

}
