import { AbstractControl } from '@angular/forms';
const ERROR_RESULT = { invalidIRN: true };
const SUCCESS_RESULT = null;
export function ValidateIRN(control: AbstractControl) {
  const irn: string = control.value;

  const irnRegex = /^[A-z]{2,3}[0-9]{4}$/;

  if (irnRegex.test(irn)) {
    return SUCCESS_RESULT;
  }

  return ERROR_RESULT;
}
