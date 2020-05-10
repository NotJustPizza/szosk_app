import { AbstractControl } from '@angular/forms';
const ERROR_RESULT = { notEqualPassword: true };
const SUCCESS_RESULT = null;

export function ValidateEqualPasswords(control: AbstractControl) {
  const password = control.get('password');
  const passwordConfirmation = control.get('passwordConfirmation');

  if (password.pristine || passwordConfirmation.pristine) {
    return ERROR_RESULT;
  }

  if (password.value === passwordConfirmation.value) {
    console.log("TAK");
    return SUCCESS_RESULT;
  }

  return ERROR_RESULT;
}
