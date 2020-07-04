import { Component, OnInit } from '@angular/core';
import { Router } from '@angular/router';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { AlertService } from 'src/app/shared/services/alert.service';
import { APP_ROUTES } from 'src/app/main/routes-config/routes-config';
import { ApiResponseHandlingService } from '../../../../../shared/services/api-response-handling.service';
import {AuthService} from '../../../../../auth/services/auth.service';
import {HttpErrorResponse} from '@angular/common/http';
import {UsersService} from '../../../../../shared/services/users/users.service';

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
    protected usersService: UsersService,
    protected apiResponseHandlingService: ApiResponseHandlingService,
    protected router: Router,
  ) {}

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
    this.responseErrorMessage = this.apiResponseHandlingService.getErrorMessage(fields);
  }

  onSubmit() {
    this.submit = true;
    this.changePasswordForm.markAllAsTouched();

    if (this.changePasswordForm.invalid) {
      return;
    }

    this.loading = true;
    this.invalidCredentials = false;

    const user = this.usersService.getActiveUser().value;
    this.authService.requestNewPasssword(user.username).subscribe(
      (response: Response) => {
        this.usersService.getResetTokensByUserId(user.id).subscribe(
          (resetTokensResponse: Response) => {
            const tokenId = this.usersService.getFirstResetTokenIdFromResponse(resetTokensResponse);
            this.authService.newPasssword(this.formControls.password.value, tokenId).subscribe(
              (newPassswordResponse: Response) => {
                this.alertService.success('Hasło zostało zmienione');
                this.router.navigate(['/' + APP_ROUTES.userProfile]);
              },
              (error: HttpErrorResponse) => {
                this.loading = true;
                this.invalidCredentials = true;
                this.responseErrorMessage = 'Nieprawidłowy lub nieważny token';
              });
          });
      },
      (error: HttpErrorResponse) => {
        this.loading = false;
        this.invalidCredentials = true;
        this.showErrorMessage(error.error);
      });
  }

  public arePasswordsEqual(): Boolean {
    return this.formControls.password.value === this.formControls.passwordConfirmation.value;
  }
}
