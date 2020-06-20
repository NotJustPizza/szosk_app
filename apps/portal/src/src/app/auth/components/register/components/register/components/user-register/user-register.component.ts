import { Component } from '@angular/core';
import {FormBuilder, FormGroup, Validators} from '@angular/forms';
import {UsersService} from '../../../../../../../shared/services/users/users.service';
import {ValidatePesel} from '../../../../../../../shared/components/validation/validators/pesel-validator';
import {ValidateAddressCode} from '../../../../../../../shared/components/validation/validators/addresscode-validator';
import {ValidateEmail} from '../../../../../../../shared/components/validation/validators/email-validator';
import {ValidatePhone} from '../../../../../../../shared/components/validation/validators/phone-validator';

@Component({
  selector: 'app-user-register',
  templateUrl: './user-register.component.html',
  styleUrls: ['./user-register.component.scss']
})
export class UserRegisterComponent {
  public registerForm: FormGroup;
  public submit = false;
  private voivodeships;

  constructor(
    protected formBuilder: FormBuilder,
    protected usersService: UsersService,
  ) {
    this.initForm();
    this.voivodeships = this.usersService.getVoivodeships();
  }

  initForm() {
    this.registerForm = this.formBuilder.group({
      name: ['', [Validators.required, Validators.minLength(2)], ],
      surname: ['', [Validators.required, Validators.minLength(2)]],
      pesel: ['', [Validators.required, ValidatePesel]],
      addressVoivodeship: ['', Validators.required],
      addressStreet: ['', [Validators.required, Validators.minLength(2)]],
      addressNumber: ['', Validators.required],
      addressCity: ['', [Validators.required, Validators.minLength(2)]],
      addressCode: ['', [Validators.required, ValidateAddressCode]],
      email: ['', [Validators.required, ValidateEmail]],
      phone: ['', [Validators.required, ValidatePhone]],
    });
  }

  get formControls() {
    return this.registerForm.controls;
  }

  public preSubmit() {
    this.submit = true;
    this.registerForm.markAllAsTouched();
  }

  public canSubmit() {
    return !this.registerForm.invalid;
  }

  public getControls() {
    return this.registerForm.controls;
  }
}
