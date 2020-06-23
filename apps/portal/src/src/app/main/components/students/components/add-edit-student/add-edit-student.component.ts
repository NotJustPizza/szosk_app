import {AfterContentChecked, Component, OnInit, ViewChild} from '@angular/core';
import { APP_ROUTES, STAFF_PERMISSIONS } from 'src/app/main/routes-config/routes-config';
import { FormBuilder } from '@angular/forms';
import { AlertService } from 'src/app/shared/services/alert.service';
import { Router, ActivatedRoute } from '@angular/router';
import { BaseAddPage } from 'src/app/shared/components/add-page/base-add-page';
import { Student } from '../../models/student';
import {UsersService} from '../../../../../shared/services/users/users.service';
import {UserRegisterComponent} from '../../../../../shared/components/register/components/user-register/user-register.component';
import {StudentRegisterComponent} from '../../../../../shared/components/register/components/student-register/student-register.component';
import {StudentsService} from '../../services/students.services';
import {User} from '../../../../../shared/models/users/user-model';
import {StudentProfile} from '../../models/studentProfile';
import {autoCloseOptions} from '../../../../../shared/models/alert/alert-options';
import {HttpErrorResponse} from '@angular/common/http';
import {ApiResponseHandlingService} from '../../../../../shared/services/api-response-handling.service';

@Component({
  selector: 'app-add-edit-student',
  templateUrl: 'add-edit-student.component.html',
  styleUrls: ['add-edit-student.component.scss']
})

export class AddEditStudentComponent extends BaseAddPage implements OnInit, AfterContentChecked {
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
    private studentsService: StudentsService,
    private apiResponseHandlingService: ApiResponseHandlingService,
    private router: Router,
    private route: ActivatedRoute
  ) { super(); }

  @ViewChild(UserRegisterComponent) private userForm: UserRegisterComponent;
  @ViewChild(StudentRegisterComponent) private studentForm: StudentRegisterComponent;

  ngOnInit() {
    this.initForm();
    const studentId = this.route.snapshot.paramMap.get('id');
    if (!studentId) {
      this.editedStudent = null;
    } else {
      this.getStudent(studentId);
    }
  }

  private getStudentProfile(profileId) {
    this.studentsService.getStudentProfile(profileId).subscribe((profile) => {
        const p = new StudentProfile(
          profile.uuid,
          profile.user,
          profile.pkk
        );
        this.editedStudent.profile = p;
        this.populateControls();
   });
  }

  private getStudent(studentId) {
    this.studentsService.getStudent(studentId).subscribe((student) => {
      const user = new User(
          student.uuid,
          student.pesel,
          student.name,
          student.surname,
          student.email,
          student.phone,
          student.is_active,
          student.student_profile,
          student.employee_profile,
          student.instructor_profile,
        );
        const s = new Student(
          user,
          null,
          null
        );
        this.editedStudent = s;
        this.getStudentProfile(s.user.studentProfile);
    });
  }

  private isEditPage() {
    return this.editedStudent;
  }

  protected initForm() {
    this.addForm = this.formBuilder.group({});
  }

  public ngAfterContentChecked(): void {
    if (this.studentForm) {
      this.studentForm.formControls['studentOrganisation'].disable();
    }
  }

  private populateControls() {
    this.userForm.formControls['name'].setValue(this.editedStudent.user.name);
    this.userForm.formControls['surname'].setValue(this.editedStudent.user.surname);
    this.userForm.formControls['pesel'].setValue(this.editedStudent.user.pesel);
    this.userForm.formControls['email'].setValue(this.editedStudent.user.email);
    this.userForm.formControls['phone'].setValue(this.editedStudent.user.phone);
    this.studentForm.formControls['pkk'].setValue(this.editedStudent.profile.pkk);
  }

  private updateEditedInstance() {
    this.editedStudent.user = new User(
      this.editedStudent.user.id,
      this.userForm.formControls['pesel'].value,
      this.userForm.formControls['name'].value,
      this.userForm.formControls['surname'].value,
      this.userForm.formControls['email'].value,
      this.userForm.formControls['phone'].value,
      this.editedStudent.user.isActive,
      this.editedStudent.user.studentProfile,
      this.editedStudent.user.employeeProfile,
      this.editedStudent.user.instructorProfile,
    );
    this.editedStudent.profile = new StudentProfile(
      this.editedStudent.profile.id,
      this.editedStudent.profile.userId,
      this.studentForm.formControls['pkk'].value,
    );
  }

  showErrorMessage(fields) {
    const fieldNamesMap = {
      'name': 'Imię',
      'surname': 'Nazwisko',
      'pesel': 'Pesel',
      'email': 'Email',
      'phone': 'Numer telefonu',
      'pkk': 'PKK'
    };
    this.responseErrorMessage = this.apiResponseHandlingService.getErrorMessage(fieldNamesMap, fields);
  }

  private onError(error: HttpErrorResponse) {
    this.loading = false;
    this.invalidCredentials = true;
    this.showErrorMessage(error.error);
  }

  public onSubmit() {
    this.submit = true;
    this.addForm.markAllAsTouched();

    this.userForm.preSubmit();
    this.studentForm.preSubmit();

    if (this.addForm.invalid || !this.userForm.canSubmit() || !this.studentForm.canSubmit()) {
      return;
    }

    this.loading = true;
    this.invalidCredentials = false;

    if (this.isEditPage()) {
      this.updateEditedInstance();
      this.studentsService.updateUser(this.editedStudent.user).subscribe(response => {
        this.studentsService.updateStudentProfile(this.editedStudent.profile).subscribe(profileUpdateResponse => {
          this.alertService.success(`Edytowano konto ${this.editedStudent.user.name} ${this.editedStudent.user.surname}`, autoCloseOptions);
          this.router.navigate(['/' + APP_ROUTES.students]);
        },
        (error: HttpErrorResponse) => {
          this.onError(error);
        });
      },
        (error: HttpErrorResponse) => {
          this.onError(error);
        });
    } else {
      // To do when endpoints are finished
    }
  }
}
