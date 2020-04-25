import { AbstractControl } from '@angular/forms';
const ERROR_RESULT = { invalidPesel: true };
const SUCCESS_RESULT = null;
export function ValidatePesel(control: AbstractControl) {
  const pesel: string = control.value;

  if (pesel.length !== 11) {
    return ERROR_RESULT;
  }

  let sum = 0;
  const multipliers = [1, 3, 7, 9, 1, 3, 7, 9, 1, 3];

  for (let i = 0; i < pesel.length - 1; i++) {
    const number = parseInt(pesel.charAt(i), 10);
    sum += number * multipliers[i];
  }

  if (sum >= 10) {
    sum = sum % 10;
  }
  const lastNumber = parseInt(pesel.charAt(10), 10);

  if (lastNumber === 10 - sum) {
    return SUCCESS_RESULT;
  }

  return ERROR_RESULT;
}
