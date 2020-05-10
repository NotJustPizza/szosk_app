import { Component, OnInit } from '@angular/core';
import { AuthService } from '../../../../services/auth.service';
import { Router, ActivatedRoute, Route } from '@angular/router';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { AlertService } from 'src/app/shared/services/alert.service';
import { APP_ROUTES } from 'src/app/main/routes-config/routes-config';
import { autoCloseOptions } from 'src/app/shared/models/alert/alert-options';
import { ValidateEqualPasswords } from 'src/app/shared/components/validation/validators/equal-password-validator';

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
    private route: ActivatedRoute,
  ) {
  }

  ngOnInit() {
    this.initForm();
  }

  get formControls() {
    return this.passwordCreationForm.controls;
  }

  initForm() {
    this.passwordCreationForm = this.formBuilder.group({
        password: ['', [Validators.required, Validators.minLength(8)]],
        passwordConfirmation: ['', [Validators.required, Validators.minLength(8)]],
      }, {validator: ValidateEqualPasswords});
  }

  onSubmit() {
    this.submit = true;
    this.passwordCreationForm.markAllAsTouched();

    if (this.passwordCreationForm.invalid) {
      return;
    }
    this.loading = true;
    this.invalidCredentials = false;
    this.alertService.success('Utworzono nowe hasło', autoCloseOptions);
    this.router.navigate(['/' + APP_ROUTES.login]);
  }

}
