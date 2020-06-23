import { Component } from '@angular/core';
import {FormBuilder, FormGroup, Validators} from '@angular/forms';
import {UsersService} from '../../../../services/users/users.service';
import {ValidatePesel} from '../../../validation/validators/pesel-validator';
import {ValidateEmail} from '../../../validation/validators/email-validator';
import {ValidatePhone} from '../../../validation/validators/phone-validator';

@Component({
  selector: 'app-user-register',
  templateUrl: './user-register.component.html',
  styleUrls: ['./user-register.component.scss']
})
export class UserRegisterComponent {
  public registerForm: FormGroup;
  public submit = false;

  constructor(
    protected formBuilder: FormBuilder,
    protected usersService: UsersService,
  ) {
    this.initForm();
  }

  initForm() {
    this.registerForm = this.formBuilder.group({
      name: ['', [Validators.required, Validators.minLength(2)], ],
      surname: ['', [Validators.required, Validators.minLength(2)]],
      pesel: ['', [Validators.required, ValidatePesel]],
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
