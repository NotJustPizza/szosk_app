import { FormGroup, FormBuilder } from '@angular/forms';
import { APP_ROUTES } from 'src/app/main/routes-config/routes-config';
import { AuthService } from '../services/auth.service';
import { AlertService } from 'src/app/shared/services/alert.service';
import { Router, ActivatedRoute } from '@angular/router';
import { OrganisationService } from '../services/organisation.service';
import { ApiResponseHandlingService } from 'src/app/shared/services/api-response-handling.service';
import { UsersService } from '../../shared/services/users/users.service';
import { CalendarService } from '../../shared/services/calendar-service';

export class BaseRegister {
  public registerForm: FormGroup;
  public loading = false;
  public submit = false;
  public invalidCredentials = false;
  public APP_ROUTES = APP_ROUTES;
  public responseErrorMessage = '';

  constructor(
    protected formBuilder: FormBuilder,
    protected authService: AuthService,
    protected organisationService: OrganisationService,
    protected alertService: AlertService,
    protected apiResponseHandlingService: ApiResponseHandlingService,
    protected usersService: UsersService,
    protected calendarService: CalendarService,
    protected router: Router,
    protected route: ActivatedRoute,
  ) {
    if (this.authService.currentUser.value) {
      this.router.navigate(['/']);
    }
  }

  get formControls() {
    return this.registerForm.controls;
  }

  showErrorMessage(fields) {
    this.responseErrorMessage = this.apiResponseHandlingService.getErrorMessage(fields);
  }
}
