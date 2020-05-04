import { Component, OnInit, OnDestroy } from '@angular/core';
import { AuthService } from '../../services/auth.service';
import { Router, ActivatedRoute } from '@angular/router';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { ValidatePesel } from 'src/app/shared/components/validation/validators/pesel-validator';
import { APP_ROUTES } from 'src/app/config';
import {ValidateEmail} from 'src/app/shared/components/validation/validators/email-validator';
import {ValidatePhone} from '../../../shared/components/validation/validators/phone-validator';
import {ValidateAddressCode} from "../../../shared/components/validation/validators/addresscode-validator";

@Component({
  selector: 'app-register',
  templateUrl: './register.component.html',
  styleUrls: ['./register.component.scss']
})
export class RegisterComponent implements OnInit {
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

  constructor(
    private formBuilder: FormBuilder,
    private authService: AuthService,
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
    this.returnUrl = this.route.snapshot.queryParams['returnUrl'] || '/';
  }
 onSubmit() {
    this.submit = true;
    this.registerForm.markAllAsTouched();
    if (this.registerForm.invalid) {
      return;
    }

    this.loading = true;
    this.invalidCredentials = false;
    this.authService
      .login(this.formControls.pesel.value, this.formControls.password.value)
      .subscribe(
        (data) => {
          this.router.navigate([this.returnUrl]);
        },
        (error) => {
          this.loading = false;
          this.invalidCredentials = true;
        }
      );
  }
}
