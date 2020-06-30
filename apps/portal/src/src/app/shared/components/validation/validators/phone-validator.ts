import { AbstractControl } from '@angular/forms';
const ERROR_RESULT = { invalidPhone: true };
const SUCCESS_RESULT = null;
export function ValidatePhone(control: AbstractControl) {
  const phone: string = control.value;

  const phoneRegex = /^\+(?:[0-9]?){6,12}[0-9]$/;

  if (phoneRegex.test(phone)) {
    return SUCCESS_RESULT;
  }

  return ERROR_RESULT;
}
