import { Component, OnInit } from '@angular/core';
import { AuthService } from '../../../../services/auth.service';
import { Router, ActivatedRoute, Route } from '@angular/router';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { AlertService } from 'src/app/shared/services/alert.service';
import { APP_ROUTES } from 'src/app/main/routes-config/routes-config';
import { autoCloseOptions } from 'src/app/shared/models/alert/alert-options';
import { ValidateEmail } from 'src/app/shared/components/validation/validators/email-validator';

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
      email: ['', [Validators.required, ValidateEmail]],
      captcha: [null, Validators.required]
    });
  }

  onSubmit() {
    this.submit = true;
    this.newPasswordRequestForm.markAllAsTouched();

    if (this.newPasswordRequestForm.invalid) {
      return;
    }

    this.loading = true;
    this.invalidCredentials = false;
    this.alertService.success('Wysłano e-mail z linkiem do resetowaniem hasła', autoCloseOptions);
    this.router.navigate(['/' + APP_ROUTES.login]);
  }
}
