import { Component, OnInit } from '@angular/core';
import {ActivatedRoute, Router} from '@angular/router';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { AlertService } from 'src/app/shared/services/alert.service';
import { APP_ROUTES } from 'src/app/main/routes-config/routes-config';
import {HttpErrorResponse} from '@angular/common/http';
import { ApiResponseHandlingService } from '../../../../../shared/services/api-response-handling.service';
import { ValidateEmailOrPesel } from '../../../../../shared/components/validation/validators/emailOrPesel-validator';
import {AuthService} from "../../../../../auth/services/auth.service";

@Component({
  selector: 'app-new-password',
  templateUrl: './new-password.component.html',
  styleUrls: ['./new-password.component.scss']
})
export class NewPasswordComponent implements OnInit {
  public newPasswordForm: FormGroup;
  public loading = false;
  public submit = false;
  public invalidCredentials = false;
  public APP_ROUTES = APP_ROUTES;
  private resetToken = '';
  public responseErrorMessage = '';

  constructor(
    protected formBuilder: FormBuilder,
    protected authService: AuthService,
    protected alertService: AlertService,
    protected apiResponseHandlingService: ApiResponseHandlingService,
    protected router: Router,
    protected route: ActivatedRoute,
  ) {
    this.route.queryParams.subscribe(param => {
        this.resetToken = param['token'];
     });
  }

  ngOnInit() {
    this.initForm();
  }

  get formControls() {
    return this.newPasswordForm.controls;
  }

  initForm() {
    this.newPasswordForm = this.formBuilder.group({
      password: ['', [Validators.required, Validators.minLength(8)]],
      passwordConfirmation: [''],
    });
  }

  showErrorMessage(message) {
    this.responseErrorMessage = message;
  }

  onSubmit() {
    this.submit = true;
    this.newPasswordForm.markAllAsTouched();

    if (this.newPasswordForm.invalid || !this.arePasswordsEqual()) {
      return;
    }

    this.loading = true;
    this.invalidCredentials = false;

        this.authService.newPasssword(this.formControls.password.value, this.resetToken).subscribe(
        (response: Response) => {
          this.alertService.success('Hasło zostało zmienione');
          this.router.navigate(['/' + APP_ROUTES.login]);
        },
        (error: HttpErrorResponse) => {
          this.loading = false;
          this.invalidCredentials = true;
          this.showErrorMessage('Nieprawidłowy lub nieważny token');
        });
  }

    public arePasswordsEqual(): Boolean {
      return this.formControls.password.value === this.formControls.passwordConfirmation.value;
  }
}
