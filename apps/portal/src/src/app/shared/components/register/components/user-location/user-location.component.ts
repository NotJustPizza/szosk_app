import {Component, Input, OnInit} from '@angular/core';
import {FormBuilder, FormControl, FormGroup, Validators} from '@angular/forms';
import {ValidateAddressCode} from '../../../validation/validators/addresscode-validator';
import {UsersService} from '../../../../services/users/users.service';
import {Location} from '../../../../models/users/location';
import {LocationModel} from '../../../../models/users/location-model';

@Component({
  selector: 'app-user-location',
  templateUrl: './user-location.component.html',
  styleUrls: ['./user-location.component.scss']
})
export class UserLocationComponent implements OnInit {
  @Input() formName;
  public locationForm: FormGroup;
  public submit = false;
  private voivodeships;

  constructor(
    protected formBuilder: FormBuilder,
    protected usersService: UsersService,
  ) {
    this.voivodeships = this.usersService.getVoivodeships();
  }

  ngOnInit() {
    this.initForm();
  }

  initForm() {
    this.locationForm = this.formBuilder.group({});
    this.locationForm.addControl(`${this.formName}addressVoivodeship`, new FormControl('', Validators.required));
    this.locationForm.addControl(`${this.formName}addressStreet`, new FormControl('', [Validators.required, Validators.minLength(2)]));
    this.locationForm.addControl(`${this.formName}addressNumber`, new FormControl('', Validators.required));
    this.locationForm.addControl(`${this.formName}addressCity`, new FormControl('', [Validators.required, Validators.minLength(2)]));
    this.locationForm.addControl(`${this.formName}addressCode`, new FormControl('', [Validators.required, ValidateAddressCode]));
  }

  get formControls() {
    return this.locationForm.controls;
  }

  public initLocation(userLocation: Location) {
    this.formControls[`${this.formName}addressVoivodeship`].setValue(userLocation.voivodeship);
    this.formControls[`${this.formName}addressStreet`].setValue(userLocation.address1);
    this.formControls[`${this.formName}addressNumber`].setValue(userLocation.address2);
    this.formControls[`${this.formName}addressCity`].setValue(userLocation.city);
    this.formControls[`${this.formName}addressCode`].setValue(userLocation.zipCode);
  }

  public getLocation() {
    return new LocationModel(
      this.formControls[`${this.formName}addressVoivodeship`].value,
      this.formControls[`${this.formName}addressStreet`].value,
      this.formControls[`${this.formName}addressNumber`].value,
      this.formControls[`${this.formName}addressCity`].value,
      this.formControls[`${this.formName}addressCode`].value
    );
  }

  public getOrganisationLocation() {
    return new Location(
      null,
      this.formControls[`${this.formName}addressStreet`].value,
      this.formControls[`${this.formName}addressNumber`].value,
      this.formControls[`${this.formName}addressCode`].value,
      this.formControls[`${this.formName}addressVoivodeship`].value,
      this.formControls[`${this.formName}addressCity`].value,
      'PL',
      true,
      null,
      null
    );
  }

  public getUserLocation(isPrimary: boolean, userId: string) {
    return new Location(
      null,
      this.formControls[`${this.formName}addressStreet`].value,
      this.formControls[`${this.formName}addressNumber`].value,
      this.formControls[`${this.formName}addressCode`].value,
      this.formControls[`${this.formName}addressVoivodeship`].value,
      this.formControls[`${this.formName}addressCity`].value,
      'PL',
      isPrimary,
      userId,
      null
    );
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
