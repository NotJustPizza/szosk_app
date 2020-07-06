import {AfterContentChecked, Component, OnInit, ViewChild} from '@angular/core';
import { APP_ROUTES, STAFF_PERMISSIONS } from 'src/app/main/routes-config/routes-config';
import {FormBuilder} from '@angular/forms';
import { AlertService } from 'src/app/shared/services/alert.service';
import { Router, ActivatedRoute } from '@angular/router';
import { BaseAddPage } from 'src/app/shared/components/add-page/base-add-page';
import { Student } from '../../../../../shared/models/users/student';
import {UserRegisterComponent} from '../../../../../shared/components/register/components/user-register/user-register.component';
import {StudentRegisterComponent} from '../../../../../shared/components/register/components/student-register/student-register.component';
import {StudentsService} from '../../services/students.services';
import {User} from '../../../../../shared/models/users/user-model';
import {StudentProfile} from '../../../../../shared/models/users/studentProfile';
import {autoCloseOptions} from '../../../../../shared/models/alert/alert-options';
import {HttpErrorResponse} from '@angular/common/http';
import {ApiResponseHandlingService} from '../../../../../shared/services/api-response-handling.service';
import {UsersService} from '../../../../../shared/services/users/users.service';
import {UserLocationComponent} from '../../../../../shared/components/register/components/user-location/user-location.component';
import {UserLocation} from '../../../../../shared/models/users/user-locations';
import {tap} from 'rxjs/operators';

@Component({
  selector: 'app-add-edit-student',
  templateUrl: 'add-edit-student.component.html',
  styleUrls: ['add-edit-student.component.scss']
})

export class AddEditStudentComponent extends BaseAddPage implements OnInit, AfterContentChecked {
  private editedStudent: Student;
  private componentsToCreate = 0;
  private componentsCreated = 0;
  private componentsToUpdate = 0;
  private componentsUpdated = 0;
  private includeAddress = false;
  public invalidCredentials = false;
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
  ) {
    super();
  }

  @ViewChild(UserRegisterComponent) private userForm: UserRegisterComponent;
  @ViewChild(StudentRegisterComponent) private studentForm: StudentRegisterComponent;
  @ViewChild(UserLocationComponent) private locationForm: UserLocationComponent;

  ngOnInit() {
    this.initForm();
    const studentId = this.route.snapshot.paramMap.get('id');
    if (!studentId) {
      this.editedStudent = null;
    } else {
      this.editedStudent = new Student(null, null, null, null);
      this.getStudent(studentId);
      this.getStudentProfile(studentId);
      this.getStudentLocation(studentId);
    }
  }

  private getStudentLocation(studentId) {
    this.usersService.getUserLocationsByUserId(studentId).subscribe((locations) => {
      const location = this.usersService.getUserPrimaryLocationFromResponse(locations);
      this.editedStudent.location = location;
      if (location) {
        this.includeAddress = true;
      }
      this.populateControls();
    });
  }

  private getStudentProfile(studentId) {
    this.studentsService.getStudentProfile(studentId).subscribe((profile) => {
      const p = this.usersService.getStudentProfileFromResponse(profile);
      this.editedStudent.profile = p;
      this.populateControls();
    });
  }

  private getStudent(studentId) {
    this.usersService.getUserByUserId(studentId).subscribe((student) => {
      const user = this.usersService.getUserFromResponse(student);
      const s = new Student(
        user,
        null,
        null,
        null
      );
      this.editedStudent = s;
      this.populateControls();
    });
  }

  private isEditPage() {
    return this.editedStudent;
  }

  protected initForm() {
    this.addForm = this.formBuilder.group({
      includeAddressCheckbox: [this.includeAddress],
    });
  }

  public ngAfterContentChecked(): void {
    if (this.studentForm) {
      this.studentForm.formControls['studentOrganisation'].disable();
    }
  }

  private populateControls() {
    if (this.editedStudent.user) {
      this.userForm.formControls['name'].setValue(this.editedStudent.user.name);
      this.userForm.formControls['surname'].setValue(this.editedStudent.user.surname);
      this.userForm.formControls['pesel'].setValue(this.editedStudent.user.pesel);
      this.userForm.formControls['email'].setValue(this.editedStudent.user.email);
      this.userForm.formControls['phone'].setValue(this.editedStudent.user.phone);
    }
    if (this.editedStudent.profile) {
      this.studentForm.formControls['pkk'].setValue(this.editedStudent.profile.pkk);
    }
    if (this.includeAddress && this.locationForm && this.editedStudent.location) {
      this.locationForm.formControls['addressStreet'].setValue(this.editedStudent.location.address1);
      this.locationForm.formControls['addressNumber'].setValue(this.editedStudent.location.address2);
      this.locationForm.formControls['addressCity'].setValue(this.editedStudent.location.city);
      this.locationForm.formControls['addressCode'].setValue(this.editedStudent.location.zipCode);
      this.locationForm.formControls['addressVoivodeship'].setValue(this.editedStudent.location.voivodeship);
    }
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
      this.editedStudent.user.instructorProfile
    );
    this.editedStudent.profile = new StudentProfile(
      this.editedStudent.profile.userId,
      this.studentForm.formControls['pkk'].value,
    );
    if (this.includeAddress) {
      this.editedStudent.location = new UserLocation(
        this.editedStudent.location?.id || null,
        this.locationForm.formControls['addressStreet'].value,
        this.locationForm.formControls['addressNumber'].value,
        this.locationForm.formControls['addressCode'].value,
        this.locationForm.formControls['addressVoivodeship'].value,
        this.locationForm.formControls['addressCity'].value,
        'PL',
        true,
        this.editedStudent.user.id,
        null
      );
    } else {
      this.editedStudent.location = null;
    }
  }

  showErrorMessage(fields) {
    this.responseErrorMessage = this.apiResponseHandlingService.getErrorMessage(fields);
  }

  private onError(error: HttpErrorResponse) {
    this.loading = false;
    this.invalidCredentials = true;
    this.showErrorMessage(error.error);
  }

  private onCreated(response, createdUser) {
    if (response instanceof HttpErrorResponse) {
      this.onError(response);
    } else {
      this.componentsCreated += 1;
      if (this.componentsCreated === this.componentsToCreate) {
        this.onCreateSuccess(createdUser);
      }
    }
  }

  private onUpdated(response) {
    if (response instanceof HttpErrorResponse) {
      this.onError(response);
    } else {
      this.componentsUpdated += 1;
      if (this.componentsUpdated === this.componentsToUpdate) {
        this.onUpdateSuccess();
      }
    }
  }

  private createUserLocation(responseUser: User) {
    const location = new UserLocation(
      null,
      this.locationForm.formControls['addressStreet'].value,
      this.locationForm.formControls['addressNumber'].value,
      this.locationForm.formControls['addressCode'].value,
      this.locationForm.formControls['addressVoivodeship'].value,
      this.locationForm.formControls['addressCity'].value,
      'PL',
      true,
      responseUser.id,
      null
    );
    return this.usersService.createUserLocation(location).pipe(tap(data => {}));
  }

  private createProfile(responseUser: User) {
    const profile = new StudentProfile(
      responseUser.id,
      this.studentForm.formControls['pkk'].value
    );
    return this.usersService.createStudentProfile(profile).pipe(tap(data => {}));
  }

  private createUserOrganisation(responseUser: User) {
    this.usersService.createUserOrganisationForActiveOrganisation(responseUser.id, []).subscribe(userOrganisationCreateResponse => {
      this.onCreated(userOrganisationCreateResponse, responseUser);
    }, (error: HttpErrorResponse) => {
      this.onCreated(error, responseUser);
    });
  }

  private createUser() {
    const user = new User(
      null,
      this.userForm.formControls['pesel'].value,
      this.userForm.formControls['name'].value,
      this.userForm.formControls['surname'].value,
      this.userForm.formControls['email'].value,
      this.userForm.formControls['phone'].value,
      true,
      null,
      null,
      null
    );
    return this.usersService.createUser(user).pipe(tap(data => {}));
  }

  private updateUserLocation() {
    if (!this.editedStudent.location.id) {
      this.createUserLocation(this.editedStudent.user).subscribe(locationCreateResponse => {
        this.onUpdated(locationCreateResponse);
      }, (error: HttpErrorResponse) => {
        this.onUpdated(error);
      });
    } else {
      this.usersService.updateUserLocation(this.editedStudent.location).subscribe(locationUpdateResponse => {
        this.onUpdated(locationUpdateResponse);
      }, (error: HttpErrorResponse) => {
        this.onUpdated(error);
      });
    }
  }

  private updateStudentProfile() {
    this.usersService.updateStudentProfile(this.editedStudent.profile).subscribe(profileUpdateResponse => {
        this.onUpdated(profileUpdateResponse);
      }, (error: HttpErrorResponse) => { this.onUpdated(error); });
  }

  private updateUser() {
    this.usersService.updateUser(this.editedStudent.user).subscribe(response => {
        this.onUpdated(response);
      }, (error: HttpErrorResponse) => { this.onUpdated(error); });
  }

  private onCreateSuccess(responseUser: User) {
    this.alertService.success(`Stworzono konto ${responseUser.name} ${responseUser.surname}`, autoCloseOptions);
    this.router.navigate(['/' + APP_ROUTES.students]);
  }

  private onUpdateSuccess() {
    this.alertService.success(`Edytowano konto ${this.editedStudent.user.name} ${this.editedStudent.user.surname}`,
      autoCloseOptions);
    this.router.navigate(['/' + APP_ROUTES.students]);
  }

  private createCompleteUser() {
    this.componentsToCreate = 3;
    this.createUser().subscribe(response => {
      const responseUser = this.usersService.getUserFromResponse(response);
      this.createUserOrganisation(responseUser);
      this.createProfile(responseUser).subscribe(profileCreateResponse => {
          this.onCreated(profileCreateResponse, responseUser);
        }, (error: HttpErrorResponse) => {
          this.onCreated(error, responseUser);
        });
      if (this.includeAddress) {
        this.componentsToCreate += 1;
        this.createUserLocation(responseUser).subscribe(locationCreateResponse => {
          this.onCreated(locationCreateResponse, responseUser);
        }, (error: HttpErrorResponse) => {
          this.onCreated(error, responseUser);
        });
      }
      this.onCreated(response, responseUser);
    }, (error: HttpErrorResponse) => {
      this.onCreated(error, null);
    });
  }

  private updateCompleteUser() {
    this.componentsToUpdate = 2;
    this.updateEditedInstance();

    if (this.includeAddress) {
      this.componentsToUpdate += 1;
      this.updateUserLocation();
    }
    this.updateUser();
    this.updateStudentProfile();
  }

  public onSubmit() {
    this.submit = true;
    this.addForm.markAllAsTouched();

    this.userForm.preSubmit();
    this.studentForm.preSubmit();
    if (this.includeAddress) {
      this.locationForm.preSubmit();
    }

    if (this.addForm.invalid || !this.userForm.canSubmit() || !this.studentForm.canSubmit() ||
      (this.includeAddress && !this.locationForm.canSubmit())) {
      return;
    }

    this.loading = true;
    this.invalidCredentials = false;

    if (this.isEditPage()) {
      this.componentsUpdated = 0;
      this.updateCompleteUser();
    } else {
      this.componentsCreated = 0;
      this.createCompleteUser();
    }
  }
}
