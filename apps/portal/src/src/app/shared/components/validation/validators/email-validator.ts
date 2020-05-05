import { AbstractControl } from '@angular/forms';
const ERROR_RESULT = { invalidEmail: true };
const SUCCESS_RESULT = null;
export function ValidateEmail(control: AbstractControl) {
  const email: string = control.value;

  const emailRegex = /^([^@\s]+)@((?:[-a-z0-9]+\.)+[a-z]{2,})$/i;

  if (emailRegex.test(email)) {
    return SUCCESS_RESULT;
  }

  return ERROR_RESULT;
}
