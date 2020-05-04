import { AbstractControl } from '@angular/forms';
const ERROR_RESULT = { invalidName: true };
const SUCCESS_RESULT = null;
export function ValidateName(control: AbstractControl) {
  const name: string = control.value;
  const splittedName: string[] = name.split(' ');

  if (splittedName.length >= 2 && splittedName[0].length > 0 && splittedName[1].length > 0) {
    return SUCCESS_RESULT;
  }

  return ERROR_RESULT;
}
