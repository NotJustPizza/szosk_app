import { Component, OnInit, OnDestroy } from '@angular/core';
import { AuthService } from '../../../../services/auth.service';
import { Router, ActivatedRoute } from '@angular/router';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { ValidatePesel } from 'src/app/shared/components/validation/validators/pesel-validator';
import { APP_ROUTES } from '../../../../../main/routes-config/routes-config';
import {ValidateEmail} from 'src/app/shared/components/validation/validators/email-validator';
import {ValidatePhone} from '../../../../../shared/components/validation/validators/phone-validator';
import {ValidateAddressCode} from "../../../../../shared/components/validation/validators/addresscode-validator";
import { AlertService } from 'src/app/shared/services/alert.service';
import { autoCloseOptions } from 'src/app/shared/models/alert/alert-options';
import { IDropdownSettings } from 'ng-multiselect-dropdown';
import { NgMultiSelectDropDownModule } from 'ng-multiselect-dropdown';

@Component({
  selector: 'app-employee-creates-user',
  templateUrl: './employee-creates-user.component.html',
  styleUrls: ['./employee-creates-user.component.scss']
})
export class EmployeeCreatesUserComponent implements OnInit {
  public registerForm: FormGroup;
  public loading = false;
  public submit = false;
  public invalidCredentials = false;
  public APP_ROUTES = APP_ROUTES;
  private returnUrl: string;
  voivodeshipid = 1;
  voivodeships = [
    { 'id' : 1 , 'name' : 'Dolnośląskie'},
    { 'id' : 2 , 'name' : 'Kujawsko-pomorskie'},
    { 'id' : 3 , 'name' : 'Lubelskie'},
    { 'id' : 4 , 'name' : 'Lubuskie'},
    { 'id' : 5 , 'name' : 'Łódzkie'},
    { 'id' : 6 , 'name' : 'Małopolskie'},
    { 'id' : 7, 'name' : 'Mazowieckie'},
    { 'id' : 8, 'name' : 'Opolskie'},
    { 'id' : 9, 'name' : 'Podkarpackie'},
    { 'id' : 10, 'name' : 'Podlaskie'},
    { 'id' : 11, 'name' : 'Pomorskie'},
    { 'id' : 12, 'name' : 'Śląskie'},
    { 'id' : 13, 'name' : 'Świętokrzyskie'},
    { 'id' : 14,  'name' : 'Warmińsko-mazurskie'},
    { 'id' : 15 , 'name' : 'Wielkopolskie'},
    { 'id' : 16, 'name' : 'Zachodniopomorskie'},
  ];
  dropdownList = [];
  selectedItems = [];
  dropdownSettings:IDropdownSettings = {};

  constructor(
    private formBuilder: FormBuilder,
    private authService: AuthService,
    private alertService: AlertService,
    private router: Router,
    private route: ActivatedRoute,
  ) {
    if (this.authService.getCurrentUser()) {
      this.router.navigate(['/']);
    }
  }

  get formControls() {
    return this.registerForm.controls;
  }

ngOnInit() {
    this.registerForm = this.formBuilder.group({
      name: ['', [Validators.required, Validators.minLength(2)]],
      surname: ['', [Validators.required, Validators.minLength(2)]],
      pesel: ['', [Validators.required, ValidatePesel]],
      addressVoivodeship: ['', Validators.required],
      addressStreet: ['', [Validators.required, Validators.minLength(2)]],
      addressNumber: ['', Validators.required],
      addressCity: ['', [Validators.required, Validators.minLength(2)]],
      addressCode: ['', [Validators.required, ValidateAddressCode]],
      email: ['', [Validators.required, ValidateEmail]],
      phone: ['', [Validators.required, ValidatePhone]],
      password: ['', [Validators.required, Validators.minLength(8)]],
    });
    this.dropdownList = [
      { item_id: 1, item_text: 'Mumbai' },
      { item_id: 2, item_text: 'Bangaluru' },
      { item_id: 3, item_text: 'Pune' },
      { item_id: 4, item_text: 'Navsari' },
      { item_id: 5, item_text: 'New Delhi' }
    ];
    this.selectedItems = [
      { item_id: 3, item_text: 'Pune' },
      { item_id: 4, item_text: 'Navsari' }
    ];
    this.dropdownSettings = {
      singleSelection: false,
      idField: 'item_id',
      textField: 'item_text',
      selectAllText: 'Select All',
      unSelectAllText: 'UnSelect All',
      itemsShowLimit: 3,
      allowSearchFilter: true
    };
  }

  public onInstructorCheckboxChange(e) {
  
  }


 onSubmit() {
    this.submit = true;
    this.registerForm.markAllAsTouched();
    if (this.registerForm.invalid) {
      return;
    }

    this.loading = true;
    this.invalidCredentials = false;
    this.alertService.success("Utworzono konto", autoCloseOptions);
    this.router.navigate(['/' + APP_ROUTES.login]);
  }
}
