import { AbstractControl } from '@angular/forms';

export function ValidatePesel(control: AbstractControl) {
  if (!control.value.startsWith('1')) {
    return { invalidPesel: true };
  }
  return null;
}
