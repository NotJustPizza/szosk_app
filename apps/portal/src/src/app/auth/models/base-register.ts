import { FormGroup, FormBuilder } from '@angular/forms';
import { APP_ROUTES } from 'src/app/main/routes-config/routes-config';
import { AuthService } from '../services/auth.service';
import { AlertService } from 'src/app/shared/services/alert.service';
import { Router, ActivatedRoute } from '@angular/router';
import { OrganisationService } from '../services/organisation.service';
import { HttpErrorResponse } from '@angular/common/http';
import { autoCloseOptions } from 'src/app/shared/models/alert/alert-options';
import { ApiResponseHandlingService } from 'src/app/shared/services/api-response-handling.service';
import {UsersService} from "../../shared/services/users/users.service";
import {CategoriesService} from "../../shared/services/categories/categories.service";
import {CalendarService} from "../../shared/services/calendar-service";

export class BaseRegister {
  public registerForm: FormGroup;
  public loading = false;
  public submit = false;
  public invalidCredentials = false;
  public APP_ROUTES = APP_ROUTES;
  public responseErrorMessage = '';

  organisations = [];
  organisationName = '';
  instructorCheckbox = false;
  nondefaultOrganisationWorkingHours = false;
  nondefaultEmployeeWorkingHours = false;
  days = [];
  voivodeships = [];
  globalCategories = [];
  organisationCategories = [];

  constructor(
    protected formBuilder: FormBuilder,
    protected authService: AuthService,
    protected organisationService: OrganisationService,
    protected alertService: AlertService,
    protected apiResponseHandlingService: ApiResponseHandlingService,
    protected usersService: UsersService,
    protected categoriesService: CategoriesService,
    protected calendarService: CalendarService,
    protected router: Router,
    protected route: ActivatedRoute,
  ) {
    if (this.authService.currentUser.value) {
      this.router.navigate(['/']);
    }
    this.organisationService.getOrganisations().subscribe(organisations => {
      this.organisations = organisations;
      this.route.queryParams.subscribe(param => {
        const organisationName = param['organisationName'];
        if (organisationName) {
          const organisation = [this.organisations.find(x => x.name.toLowerCase().trim() === organisationName.toLowerCase().trim())];
          if (organisation[0] !== undefined) {
            this.registerForm.controls['organisation'].setValue(organisation[0].uuid);
            this.organisations = organisation;
          }
        }
      });
    });
    this.voivodeships = this.usersService.getVoivodeships();
    this.days = this.calendarService.getPossibleDays();
    /* TO DO when categories endpoint won't require token
    this.categoriesService.getGlobalCategories().subscribe( globalCategories => {
      this.globalCategories = globalCategories;
    });
    Then replace the line below with this */
    this.globalCategories = categoriesService.getPossibleCategories();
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
      'organisation_name': 'Nazwa ośrodka',
      'organisation_default_billing': 'Domyślna cena kursu (w zł)',
      'organisation_primary_location_address1': 'Ulica w adresie ośrodka',
      'organisation_primary_location_address2': 'Numer w adresie ośrodka',
      'organisation_primary_location_zip_code': 'Kod pocztowy w adresie ośrodka',
      'organisation_primary_location_voivodeship': 'Województwo w adresie ośrodka',
      'organisation_primary_location_city': 'Miasto w adresie ośrodka',
    };
    this.responseErrorMessage = this.apiResponseHandlingService.getErrorMessage(fieldNamesMap, fields);
  }
}
