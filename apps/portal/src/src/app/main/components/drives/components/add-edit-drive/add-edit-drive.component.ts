import {AfterViewInit, Component, OnInit, ViewChild} from '@angular/core';
import { APP_ROUTES, STAFF_PERMISSIONS } from 'src/app/main/routes-config/routes-config';
import {FormBuilder} from '@angular/forms';
import { AlertService } from 'src/app/shared/services/alert.service';
import { Router, ActivatedRoute } from '@angular/router';
import { BaseAddPage } from 'src/app/shared/components/add-page/base-add-page';
import {User} from '../../../../../shared/models/users/user-model';
import {autoCloseOptions} from '../../../../../shared/models/alert/alert-options';
import {HttpErrorResponse} from '@angular/common/http';
import {ApiResponseHandlingService} from '../../../../../shared/services/api-response-handling.service';
import {UsersService} from '../../../../../shared/services/users/users.service';
import {Drive} from '../../../../../shared/models/drives/drive';

@Component({
  selector: 'app-add-edit-drive',
  templateUrl: 'add-edit-drive.component.html',
  styleUrls: ['add-edit-drive.component.scss']
})

export class AddEditDriveComponent extends BaseAddPage implements OnInit {
  private editedDrive: Drive;
  private driveStudentUser: User;
  private driveInstructorUser: User;
  private componentsToCreate = 0;
  private componentsCreated = 0;
  private componentsToUpdate = 0;
  private componentsUpdated = 0;

  public invalidCredentials = false;
  STAFF_PERMISSIONS = STAFF_PERMISSIONS;
  APP_ROUTES = APP_ROUTES;
  public responseErrorMessage = '';

  constructor(
    private formBuilder: FormBuilder,
    private alertService: AlertService,
    private usersService: UsersService,
    private apiResponseHandlingService: ApiResponseHandlingService,
    private router: Router,
    private route: ActivatedRoute
  ) {
    super();
  }

  ngOnInit() {
    this.initForm();
    const driveId = this.route.snapshot.paramMap.get('id');
    if (!driveId) {
      this.editedDrive = null;
    } else {
      this.editedDrive = new Drive(null, null, null, null, null,
        [], null, null, null, false, false);
    }
  }

  private isEditPage() {
    return this.editedDrive;
  }


  protected initForm() {
    this.addForm = this.formBuilder.group({
    });
  }

  private populateControls() {

  }

  private updateEditedInstance() {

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

  private onCreateSuccess(responseUser: User) {
    this.alertService.success(`Stworzono jazdę`, autoCloseOptions);
    this.router.navigate(['/' + APP_ROUTES.drives]);
  }

  private onUpdateSuccess() {
    this.alertService.success(`Edytowano jazdę`, autoCloseOptions);
    this.router.navigate(['/' + APP_ROUTES.drives]);
  }

  private createCompleteDrive() {
    // this.componentsToCreate = x;
  }

  private updateCompleteDrive() {
    this.componentsToUpdate = 2;
  }

  public onSubmit() {
    this.submit = true;
    this.addForm.markAllAsTouched();


    if (this.addForm.invalid) {
      return;
    }

    this.loading = true;
    this.invalidCredentials = false;

    if (this.isEditPage()) {
      this.updateCompleteDrive();
    } else {
      this.createCompleteDrive();
    }
  }
}
