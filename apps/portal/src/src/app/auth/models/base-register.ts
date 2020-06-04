import { FormGroup, FormBuilder } from '@angular/forms';
import { APP_ROUTES } from 'src/app/main/routes-config/routes-config';
import { AuthService } from '../services/auth.service';
import { AlertService } from 'src/app/shared/services/alert.service';
import { Router, ActivatedRoute } from '@angular/router';
import { OrganisationService } from '../services/organisation.service';
import { HttpErrorResponse } from '@angular/common/http';
import { autoCloseOptions } from 'src/app/shared/models/alert/alert-options';

export class BaseRegister {
  public registerForm: FormGroup;
  public loading = false;
  public submit = false;
  public invalidCredentials = false;
  public APP_ROUTES = APP_ROUTES;
  public responseErrorMessage = '';

  organisations = [];
  organisationName = '';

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
    protected organisationService: OrganisationService,
    protected alertService: AlertService,
    protected router: Router,
    protected route: ActivatedRoute,
  ) {
    if (this.authService.getCurrentUser()) {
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
  }

  get formControls() {
    return this.registerForm.controls;
  }

  getAllFieldsErrors(fields) {
    const result = {};
    function recurse (cur, prop) {
        if (Object(cur) !== cur) {
            result[prop] = cur;
        } else if (Array.isArray(cur)) {
             for (let i = 0, l = cur.length; i < l; i++) {
                 recurse(cur[i], prop);
            if (l === 0) {
                result[prop] = [];
            }
          }
        } else {
            let isEmpty = true;
            // tslint:disable-next-line: forin
            for (const p in cur) {
                isEmpty = false;
                recurse(cur[p], prop ? prop + '_' + p : p);
            }
            if (isEmpty && prop) {
                result[prop] = {};
            }
        }
    }
    recurse(fields, '');
    return result;
}

  showErrorMessage(fields) {
    const errorsMap = {
      'exists': {'message': 'Dane są już używane: ', 'fields': []},
      'blank': {'message': 'Wypełnij puste pola: ', 'fields': []},
      'valid': {'message': 'Nieprawidłowe dane: ', 'fields': []},
      'no more than': {'message': 'Maksymalna długość danych: ', 'fields': []},
      'at least': {'message': 'Minimalna długość danych: ', 'fields': []}
    };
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
    };
    const fieldsErrors = this.getAllFieldsErrors(fields);
    // tslint:disable-next-line: forin
    for (const fieldKey in fieldsErrors) {
      const error = fieldsErrors[fieldKey];
      const fieldName = fieldKey in fieldNamesMap ? fieldNamesMap[fieldKey] : fieldKey;
      for (const errorKey in errorsMap) {
        if (error.includes(errorKey)) {
          if (errorKey === 'no more than' || errorKey === 'at least') {
            const allowedLength = error.substring(error.lastIndexOf(errorKey) + errorKey.length + 1, error.lastIndexOf('characters'));
            errorsMap[errorKey].fields.push(fieldName + ' (' + allowedLength + ')');
          } else {
            errorsMap[errorKey].fields.push(fieldName);
          }
        }
      }
    }
    let errorMessage = '';
    // tslint:disable-next-line: forin
    for (const errorKey in errorsMap) {
      const key = errorsMap[errorKey];
      if (key.fields.length > 0) {
        errorMessage = errorMessage.concat(key.message, key.fields, '. ');
      }
    }
    this.responseErrorMessage = errorMessage;
  }
}
