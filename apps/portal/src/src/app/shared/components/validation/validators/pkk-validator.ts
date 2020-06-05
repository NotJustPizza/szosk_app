import { AbstractControl } from '@angular/forms';
const ERROR_RESULT = { invalidPKK: true };
const SUCCESS_RESULT = null;
export function ValidatePKK(control: AbstractControl) {
  const pkk: string = control.value;

  const pkkRegex = /^[0-9]{20}$/;

  if (pkkRegex.test(pkk)) {
    return SUCCESS_RESULT;
  }

  return ERROR_RESULT;
}
