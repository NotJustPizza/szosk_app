import {AfterContentChecked, Component, OnInit, ViewChild} from '@angular/core';
import { APP_ROUTES, STAFF_PERMISSIONS } from 'src/app/main/routes-config/routes-config';
import {FormBuilder} from '@angular/forms';
import { AlertService } from 'src/app/shared/services/alert.service';
import { Router, ActivatedRoute } from '@angular/router';
import { BaseAddPage } from 'src/app/shared/components/add-page/base-add-page';
import { Student } from '../../models/student';
import {UserRegisterComponent} from '../../../../../shared/components/register/components/user-register/user-register.component';
import {StudentRegisterComponent} from '../../../../../shared/components/register/components/student-register/student-register.component';
import {StudentsService} from '../../services/students.services';
import {User} from '../../../../../shared/models/users/user-model';
import {StudentProfile} from '../../models/studentProfile';
import {autoCloseOptions} from '../../../../../shared/models/alert/alert-options';
import {HttpErrorResponse} from '@angular/common/http';
import {ApiResponseHandlingService} from '../../../../../shared/services/api-response-handling.service';
import {UsersService} from '../../../../../shared/services/users/users.service';
import {UserLocationComponent} from '../../../../../shared/components/register/components/user-location/user-location.component';
import {UserLocation} from '../../../../../shared/models/users/user-locations';

@Component({
  selector: 'app-add-edit-student',
  templateUrl: 'add-edit-student.component.html',
  styleUrls: ['add-edit-student.component.scss']
})

export class AddEditStudentComponent extends BaseAddPage implements OnInit, AfterContentChecked {
  private editedStudent: Student;
  private includeAddress = true;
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
      this.getStudent(studentId);
    }
  }

  private getStudentLocation() {
    this.studentsService.getUserLocations(this.editedStudent.user.id).subscribe((locations) => {
      const location = this.studentsService.getUserPrimaryLocationFromResponse(locations);
      this.editedStudent.location = location;
      this.populateControls();
    });
  }

  private getStudentProfile(profileId) {
    this.studentsService.getStudentProfile(profileId).subscribe((profile) => {
      const p = this.studentsService.getStudentProfileFromResponse(profile);
      this.editedStudent.profile = p;
      this.getStudentLocation();
    });
  }

  private getStudent(studentId) {
    this.studentsService.getStudent(studentId).subscribe((student) => {
      const user = this.studentsService.getUserFromResponse(student);
      const s = new Student(
        user,
        null,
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
    this.userForm.formControls['name'].setValue(this.editedStudent.user.name);
    this.userForm.formControls['surname'].setValue(this.editedStudent.user.surname);
    this.userForm.formControls['pesel'].setValue(this.editedStudent.user.pesel);
    this.userForm.formControls['email'].setValue(this.editedStudent.user.email);
    this.userForm.formControls['phone'].setValue(this.editedStudent.user.phone);
    this.studentForm.formControls['pkk'].setValue(this.editedStudent.profile.pkk);
    if (this.isEditPage()) {
      if (this.editedStudent.location) {
        this.locationForm.formControls['addressStreet'].setValue(this.editedStudent.location.address1);
        this.locationForm.formControls['addressNumber'].setValue(this.editedStudent.location.address2);
        this.locationForm.formControls['addressCity'].setValue(this.editedStudent.location.city);
        this.locationForm.formControls['addressCode'].setValue(this.editedStudent.location.zipCode);
        this.locationForm.formControls['addressVoivodeship'].setValue(this.editedStudent.location.voivodeship);
      } else {
        this.includeAddress = false;
      }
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
      this.editedStudent.user.instructorProfile,
    );
    this.editedStudent.profile = new StudentProfile(
      this.editedStudent.profile.userId,
      this.studentForm.formControls['pkk'].value,
    );
    if (this.includeAddress) {
      this.editedStudent.location = new UserLocation(
        null,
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
    this.usersService.createUserLocation(location).subscribe(locationCreateResponse => {
        this.alertService.success(`Stworzono konto ${responseUser.name} ${responseUser.surname}`, autoCloseOptions);
        this.router.navigate(['/' + APP_ROUTES.students]);
      },
      (error: HttpErrorResponse) => {
        this.onError(error);
      });
  }

  private createProfile(responseUser: User) {
    const profile = new StudentProfile(
      responseUser.id,
      this.studentForm.formControls['pkk'].value
    );
    this.studentsService.createStudentProfile(profile).subscribe(profileCreateResponse => {
        if (this.includeAddress) {
          this.createUserLocation(responseUser);
        } else {
          this.alertService.success(`Stworzono konto ${responseUser.name} ${responseUser.surname}`, autoCloseOptions);
          this.router.navigate(['/' + APP_ROUTES.students]);
        }
      },
      (error: HttpErrorResponse) => {
        this.onError(error);
      });
  }

  private createUserOrganisation(responseUser: User) {
    this.studentsService.createUserOrganisationForActiveOrganisation(responseUser.id).subscribe(userOrganisationCreateResponse => {
        this.createProfile(responseUser);
      },
      (error: HttpErrorResponse) => {
        this.onError(error);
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
      null,
    );
    this.studentsService.createUser(user).subscribe(response => {
        const responseUser = this.studentsService.getUserFromResponse(response);
        this.createUserOrganisation(responseUser);
      },
      (error: HttpErrorResponse) => {
        this.onError(error);
      });
  }

  private updateUserLocation() {
    this.usersService.updateUserLocation(this.editedStudent.location).subscribe(locationUpdateResponse => {
        this.alertService.success(`Edytowano konto ${this.editedStudent.user.name} ${this.editedStudent.user.surname}`,
          autoCloseOptions);
        this.router.navigate(['/' + APP_ROUTES.students]);
      },
      (error: HttpErrorResponse) => {
        this.onError(error);
      });
  }

  private updateStudentProfile() {
    this.studentsService.updateStudentProfile(this.editedStudent.profile).subscribe(profileUpdateResponse => {
        if (this.includeAddress) {
          if (this.editedStudent.location.id) {
            this.updateUserLocation();
          } else {
            this.createUserLocation(this.editedStudent.user);
          }
        } else {
          this.alertService.success(`Edytowano konto ${this.editedStudent.user.name} ${this.editedStudent.user.surname}`,
            autoCloseOptions);
          this.router.navigate(['/' + APP_ROUTES.students]);
        }
      },
      (error: HttpErrorResponse) => {
        this.onError(error);
      });

  }

  private updateUser() {
    this.studentsService.updateUser(this.editedStudent.user).subscribe(response => {
        this.updateStudentProfile();
      },
      (error: HttpErrorResponse) => {
        this.onError(error);
      });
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
      this.updateEditedInstance();
      this.updateUser();
    } else {
      this.createUser();
    }
  }
}
