import { AbstractControl } from '@angular/forms';
import {ValidateEmail} from './email-validator';
import {ValidatePesel} from './pesel-validator';
const ERROR_RESULT = { invalidEmailOrPesel: true };
const SUCCESS_RESULT = null;
export function ValidateEmailOrPesel(control: AbstractControl) {
  if (ValidateEmail(control) === null) {
    return SUCCESS_RESULT;
  }

  if (ValidatePesel(control) === null) {
    return SUCCESS_RESULT;
  }

  return ERROR_RESULT;
}
