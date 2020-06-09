import { Component, OnInit } from '@angular/core';
import { AuthService } from '../../../../services/auth.service';
import { Router } from '@angular/router';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { AlertService } from 'src/app/shared/services/alert.service';
import { APP_ROUTES } from 'src/app/main/routes-config/routes-config';
import {HttpErrorResponse} from '@angular/common/http';
import { ApiResponseHandlingService } from '../../../../../shared/services/api-response-handling.service';
import { ValidateEmailOrPesel } from '../../../../../shared/components/validation/validators/emailOrPesel-validator';

@Component({
  selector: 'app-new-password-request',
  templateUrl: './new-password-request.component.html',
  styleUrls: ['./new-password-request.component.scss']
})
export class NewPasswordRequestComponent implements OnInit {
  public newPasswordRequestForm: FormGroup;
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
    return this.newPasswordRequestForm.controls;
  }

  initForm() {
    this.newPasswordRequestForm = this.formBuilder.group({
      emailOrPesel: ['', [Validators.required, ValidateEmailOrPesel]],
      captcha: [null, Validators.required]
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
    this.newPasswordRequestForm.markAllAsTouched();

    if (this.newPasswordRequestForm.invalid) {
      return;
    }

    this.loading = true;
    this.invalidCredentials = false;
    const emailOrPesel = this.formControls.emailOrPesel.value;

    this.authService.requestNewPasssword(emailOrPesel).subscribe(
        (response: Response) => {
          this.alertService.success('Na e-mail powiązany z tym kontem wysłano wiadomoćś z linkiem do resetowaniem hasła');
          this.router.navigate(['/' + APP_ROUTES.login]);
        },
        (error: HttpErrorResponse) => {
          this.loading = false;
          this.invalidCredentials = true;
          console.log(error);
          this.showErrorMessage(error.error);
        });
  }
}
