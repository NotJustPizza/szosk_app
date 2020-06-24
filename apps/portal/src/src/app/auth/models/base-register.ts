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
    const fieldNamesMap = {
      'name': 'Imię',
      'surname': 'Nazwisko',
      'pesel': 'Pesel',
      'email': 'Email',
      'phone': 'Numer telefonu',
      'pkk': 'PKK',
      'irn': 'Numer uprawnień instruktora',
      'categories': 'Kategorie',
      'position': 'Stanowisko',
      'organisation_name': 'Nazwa ośrodka',
      'organisation_default_billing': 'Domyślna cena kursu (w zł)',
      'organisation_nip': 'NIP',
      'organisation_email': 'Email ośrodka',
      'organisation_phone': 'Numer telefonu ośrodka',
      'organisation_categories': 'Kategorie ośrodka',
      'organisation_primary_location_address1': 'Ulica w adresie ośrodka',
      'organisation_primary_location_address2': 'Numer w adresie ośrodka',
      'organisation_primary_location_zip_code': 'Kod pocztowy w adresie ośrodka',
      'organisation_primary_location_voivodeship': 'Województwo w adresie ośrodka',
      'organisation_primary_location_city': 'Miasto w adresie ośrodka',
    };
    this.responseErrorMessage = this.apiResponseHandlingService.getErrorMessage(fieldNamesMap, fields);
  }
}
