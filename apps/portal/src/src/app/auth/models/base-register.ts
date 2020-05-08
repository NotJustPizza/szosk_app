import { FormGroup, FormBuilder } from '@angular/forms';
import { APP_ROUTES } from 'src/app/main/routes-config/routes-config';
import { AuthService } from '../services/auth.service';
import { AlertService } from 'src/app/shared/services/alert.service';
import { Router } from '@angular/router';
import { autoCloseOptions } from 'src/app/shared/models/alert/alert-options';

export class BaseRegister {
  public registerForm: FormGroup;
  public loading = false;
  public submit = false;
  public invalidCredentials = false;
  public APP_ROUTES = APP_ROUTES;

  voivodeships = [
    { id: 1, name: 'Dolnośląskie' },
    { id: 2, name: 'Kujawsko-pomorskie' },
    { id: 3, name: 'Lubelskie' },
    { id: 4, name: 'Lubuskie' },
    { id: 5, name: 'Łódzkie' },
    { id: 6, name: 'Małopolskie' },
    { id: 7, name: 'Mazowieckie' },
    { id: 8, name: 'Opolskie' },
    { id: 9, name: 'Podkarpackie' },
    { id: 10, name: 'Podlaskie' },
    { id: 11, name: 'Pomorskie' },
    { id: 12, name: 'Śląskie' },
    { id: 13, name: 'Świętokrzyskie' },
    { id: 14, name: 'Warmińsko-mazurskie' },
    { id: 15, name: 'Wielkopolskie' },
    { id: 16, name: 'Zachodniopomorskie' },
  ];
  selectedPeople = [];

  constructor(
    protected formBuilder: FormBuilder,
    protected authService: AuthService,
    protected alertService: AlertService,
    protected router: Router,
  ) {
    if (this.authService.getCurrentUser()) {
      this.router.navigate(['/']);
    }
  }

  get formControls() {
    return this.registerForm.controls;
  }

  onSubmit() {
    this.submit = true;
    this.registerForm.markAllAsTouched();

    if (this.registerForm.invalid) {
      return;
    }
    this.loading = true;
    this.invalidCredentials = false;
    this.alertService.success('Utworzono konto', autoCloseOptions);
    this.router.navigate(['/' + APP_ROUTES.login]);
  }
}
