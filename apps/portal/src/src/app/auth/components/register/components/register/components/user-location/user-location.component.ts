import { Component } from '@angular/core';
import {FormBuilder, FormGroup, Validators} from '@angular/forms';
import {UsersService} from '../../../../../../../shared/services/users/users.service';
import {ValidateAddressCode} from '../../../../../../../shared/components/validation/validators/addresscode-validator';

@Component({
  selector: 'app-user-location',
  templateUrl: './user-location.component.html',
  styleUrls: ['./user-location.component.scss']
})
export class UserLocationComponent {
  public locationForm: FormGroup;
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
    this.locationForm = this.formBuilder.group({
      addressVoivodeship: ['', Validators.required],
      addressStreet: ['', [Validators.required, Validators.minLength(2)]],
      addressNumber: ['', Validators.required],
      addressCity: ['', [Validators.required, Validators.minLength(2)]],
      addressCode: ['', [Validators.required, ValidateAddressCode]]
    });
  }

  get formControls() {
    return this.locationForm.controls;
  }

  public preSubmit() {
    this.submit = true;
    this.locationForm.markAllAsTouched();
  }

  public canSubmit() {
    return !this.locationForm.invalid;
  }

  public getControls() {
    return this.locationForm.controls;
  }
}
