import { AbstractControl } from '@angular/forms';
const ERROR_RESULT = { invalidNip: true };
const SUCCESS_RESULT = null;
export function ValidateNip(control: AbstractControl) {
  let nip: string = control.value;

  nip = nip.replace(/[\ \-]/gi, '');

  if (nip.length !== 10 || isNaN(parseInt(nip, 10))) {
    return ERROR_RESULT;
  }

  const weights = [6, 5, 7, 2, 3, 4, 5, 6, 7];
  let sum = 0;
  const controlNumber = parseInt(nip.substring(9, 10), 10);
  const weightCount = weights.length;
  for (let i = 0; i < weightCount; i++) {
    sum += (parseInt(nip.substr(i, 1), 10) * weights[i]);
  }

  if (sum % 11 !== controlNumber) {
    return ERROR_RESULT;
  }

  return SUCCESS_RESULT;
}
