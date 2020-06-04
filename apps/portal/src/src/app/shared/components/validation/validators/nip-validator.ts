import { AbstractControl } from '@angular/forms';
const ERROR_RESULT = { invalidNip: true };
const SUCCESS_RESULT = null;
export function ValidateNip(control: AbstractControl) {
  const nip: string = control.value;

  if (nip.length !== 10 || isNaN(parseInt(nip))) {
    return ERROR_RESULT;
  }

  return SUCCESS_RESULT;
}
