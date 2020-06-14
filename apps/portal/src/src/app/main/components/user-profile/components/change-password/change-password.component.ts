import { Component, OnInit } from '@angular/core';
import { Router } from '@angular/router';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { AlertService } from 'src/app/shared/services/alert.service';
import { APP_ROUTES } from 'src/app/main/routes-config/routes-config';
import {HttpErrorResponse} from '@angular/common/http';
import { ApiResponseHandlingService } from '../../../../../shared/services/api-response-handling.service';
import { ValidateEmailOrPesel } from '../../../../../shared/components/validation/validators/emailOrPesel-validator';
import {AuthService} from "../../../../../auth/services/auth.service";

@Component({
  selector: 'app-change-password',
  templateUrl: './change-password.component.html',
  styleUrls: ['./change-password.component.scss']
})
export class ChangePasswordComponent implements OnInit {
  public changePasswordForm: FormGroup;
  public loading = false;
  public submit = false;
  public invalidCredentials = false;
  public APP_ROUTES = APP_ROUTES;
  public responseErrorMessage = '';

  constructor(
    protected formBuilder: FormBuilder,
    protected authService: AuthService,
    protected alertService: AlertService,
    protected apiResponseHandlingService: ApiResponseHandlingService,
    protected router: Router,
  ) { }

  ngOnInit() {
    this.initForm();
  }

  get formControls() {
    return this.changePasswordForm.controls;
  }

  initForm() {
    this.changePasswordForm = this.formBuilder.group({
      password: ['', [Validators.required, Validators.minLength(8)]],
      passwordConfirmation: [''],
    });
  }

  showErrorMessage(fields) {
    const fieldNamesMap = {
      'pesel': 'Pesel',
      'email': 'Email',
      'error': 'Email lub pesel',
      'detail': '',
    };
    this.responseErrorMessage = this.apiResponseHandlingService.getErrorMessage(fieldNamesMap, fields);
  }

  onSubmit() {
    this.submit = true;
    this.changePasswordForm.markAllAsTouched();

    if (this.changePasswordForm.invalid) {
      return;
    }

    this.loading = true;
    this.invalidCredentials = false;

    // TO DO
  }

    public arePasswordsEqual(): Boolean {
    return this.formControls.password.value === this.formControls.passwordConfirmation.value;
  }
}
