import { AbstractControl } from '@angular/forms';
const ERROR_RESULT = { invalidAddressCode: true };
const SUCCESS_RESULT = null;
export function ValidateAddressCode(control: AbstractControl) {
  const code: string = control.value;

  const codeRegex = /(\b\d{2}-\d{3})\b|(\b\d{5}\b)/;

  if (codeRegex.test(code)) {
    return SUCCESS_RESULT;
  }

  return ERROR_RESULT;
}
