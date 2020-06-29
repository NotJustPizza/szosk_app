import { Component } from '@angular/core';
import {FormBuilder, FormGroup, Validators} from '@angular/forms';
import {OrganisationService} from '../../../../../auth/services/organisation.service';
import {ValidatePKK} from '../../../validation/validators/pkk-validator';

@Component({
  selector: 'app-student-register',
  templateUrl: './student-register.component.html',
  styleUrls: ['./student-register.component.scss']
})
export class StudentRegisterComponent {
  public registerForm: FormGroup;
  public submit = false;
  organisations;

  constructor(
    protected formBuilder: FormBuilder,
    protected organisationService: OrganisationService,
  ) {
    this.initForm();
    this.organisationService.getOrganisations().subscribe(organisations => {
      this.organisations = organisations;
    });
  }

  initForm() {
    this.registerForm = this.formBuilder.group({
      studentOrganisation: ['', Validators.required],
      pkk: ['', [Validators.required, ValidatePKK]]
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
