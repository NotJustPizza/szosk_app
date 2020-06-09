import { Injectable } from '@angular/core';

@Injectable({ providedIn: 'root' })
export class ApiResponseHandlingService {
  constructor() {}

  private errorsMap = {
      'exists': {'message': 'Dane są już używane: ', 'fields': []},
      'blank': {'message': 'Wypełnij puste pola: ', 'fields': []},
      'valid': {'message': 'Nieprawidłowe dane: ', 'fields': []},
      'no more than': {'message': 'Maksymalna długość danych: ', 'fields': []},
      'at least': {'message': 'Minimalna długość danych: ', 'fields': []},
      'Check provided data': {'message': 'Sprawdź poprawność podanych danych: ', 'fields': []},
  };

  private registerFieldNamesMap = {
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

  public getErrorMessage(fieldNamesMap, fields) {
    const fieldsErrors = this.getAllFieldsErrors(fields);
    // tslint:disable-next-line: forin
    for (const fieldKey in fieldsErrors) {
      const error = fieldsErrors[fieldKey];
      const fieldName = fieldKey in fieldNamesMap ? fieldNamesMap[fieldKey] : fieldKey;
      for (const errorKey in this.errorsMap) {
        if (error.includes(errorKey)) {
          if (errorKey === 'no more than' || errorKey === 'at least') {
            const allowedLength = error.substring(error.lastIndexOf(errorKey) + errorKey.length + 1, error.lastIndexOf('characters'));
            this.errorsMap[errorKey].fields.push(fieldName + ' (' + allowedLength + ')');
          } else {
            this.errorsMap[errorKey].fields.push(fieldName);
          }
        }
      }
    }
    let errorMessage = '';
    // tslint:disable-next-line: forin
    for (const errorKey in this.errorsMap) {
      const key = this.errorsMap[errorKey];
      if (key.fields.length > 0) {
        errorMessage = errorMessage.concat(key.message, key.fields, '. ');
      }
    }
    return errorMessage;
  }
}
