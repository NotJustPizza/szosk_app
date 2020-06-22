import {Component, OnInit, ViewChild} from '@angular/core';
import { APP_ROUTES, STAFF_PERMISSIONS } from 'src/app/main/routes-config/routes-config';
import { FormBuilder, Validators } from '@angular/forms';
import { AlertService } from 'src/app/shared/services/alert.service';
import { Router, ActivatedRoute } from '@angular/router';
import { BaseAddPage } from 'src/app/shared/components/add-page/base-add-page';
import { Student } from '../../models/student';
import {UsersService} from '../../../../../shared/services/users/users.service';
import {UserRegisterComponent} from '../../../../../auth/components/register/components/register/components/user-register/user-register.component';
import {StudentRegisterComponent} from '../../../../../auth/components/register/components/register/components/student-register/student-register.component';

@Component({
  selector: 'app-add-edit-student',
  templateUrl: 'add-edit-student.component.html',
  styleUrls: ['add-edit-student.component.scss']
})
export class AddEditStudentComponent extends BaseAddPage implements OnInit {
  private editedStudent: Student;
  public loading = false;
  public submit = false;
  public invalidCredentials = false;
  public APP_ROUTES = APP_ROUTES;
  public STAFF_PERMISSIONS = STAFF_PERMISSIONS;
  public responseErrorMessage = '';
  constructor(
    private formBuilder: FormBuilder,
    private alertService: AlertService,
    private usersService: UsersService,
    private router: Router,
    private route: ActivatedRoute
  ) { super(); }

  @ViewChild(UserRegisterComponent) private userForm: UserRegisterComponent;
  @ViewChild(StudentRegisterComponent) private studentForm: StudentRegisterComponent;

  ngOnInit() {
    this.initForm();
    const studentId = +this.route.snapshot.paramMap.get('id');
    if (!studentId) {
      this.editedStudent = null;
    }
    this.initForm();
  }

  private isEditPage() {
    return this.editedStudent;
  }

  protected initForm() {
    const name = this.editedStudent?.user.name || '';
    const surname = this.editedStudent?.user.surname || '';
    const pesel = this.editedStudent?.user.pesel || '';
    const email = this.editedStudent?.user.email || '';
    const phone = this.editedStudent?.user.phone || '';
    const pkk = this.editedStudent?.profile.pkk || '';
  }

  public onSubmit() {
    this.submit = true;
    this.addForm.markAllAsTouched();

    if (this.addForm.invalid) {
      return;
    }

    this.loading = true;
    this.invalidCredentials = false;

    // To do
  }
}
