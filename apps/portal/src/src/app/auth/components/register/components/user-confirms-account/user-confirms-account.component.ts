import { Component, OnInit } from '@angular/core';
import { AuthService } from '../../../../services/auth.service';
import { Router, ActivatedRoute, Route } from '@angular/router';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { AlertService } from 'src/app/shared/services/alert.service';
import { APP_ROUTES } from 'src/app/main/routes-config/routes-config';
import { autoCloseOptions } from 'src/app/shared/models/alert/alert-options';

@Component({
  selector: 'app-user-confirms-account',
  templateUrl: './user-confirms-account.component.html',
  styleUrls: ['./user-confirms-account.component.scss']
})

export class UserConfirmsAccountComponent implements OnInit {
  public passwordCreationForm: FormGroup;
  public loading = false;
  public submit = false;
  public invalidCredentials = false;
  public APP_ROUTES = APP_ROUTES;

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
    return this.passwordCreationForm.controls;
  }

  initForm() {
    this.passwordCreationForm = this.formBuilder.group({
        password: ['', [Validators.required, Validators.minLength(8)]],
        passwordConfirmation: [''],
      });
  }

  onSubmit() {
    this.submit = true;
    this.passwordCreationForm.markAllAsTouched();

    if (this.passwordCreationForm.invalid || !this.arePasswordsEqual()) {
      return;
    }

    this.loading = true;
    this.invalidCredentials = false;
    this.alertService.success('Utworzono nowe hasło', autoCloseOptions);
    this.router.navigate(['/' + APP_ROUTES.login]);
  }

  public arePasswordsEqual(): Boolean {
    return this.formControls.password.value === this.formControls.passwordConfirmation.value;
  }
}
