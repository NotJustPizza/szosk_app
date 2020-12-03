import { Component, OnInit, OnDestroy } from '@angular/core';
import { AuthService } from '../../services/auth.service';
import { Router, ActivatedRoute } from '@angular/router';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { ValidatePesel } from 'src/app/shared/components/validation/validators/pesel-validator';
import { APP_ROUTES } from 'src/app/main/routes-config/routes-config';
import { Organisation } from '../../models/organisation';
import { OrganisationService } from '../../services/organisation.service';

@Component({
  selector: 'app-login',
  templateUrl: './login.component.html',
  styleUrls: ['./login.component.scss'],
})

export class LoginComponent implements OnInit {
  public loginForm: FormGroup;
  public loading = false;
  public submit = false;
  public invalidCredentials = false;
  public APP_ROUTES = APP_ROUTES;
  private returnUrl: string;
  public organisations: Organisation[];

  constructor(
    private formBuilder: FormBuilder,
    private authService: AuthService,
    private router: Router,
    private route: ActivatedRoute,
    private organisationService: OrganisationService
  ) {
    if (this.authService.currentUser.value) {
      this.router.navigate(['/']);
    }
  }

  get formControls() {
    return this.loginForm.controls;
  }

  ngOnInit() {
    this.loginForm = this.formBuilder.group({
      pesel: ['', [Validators.required, ValidatePesel]],
      password: ['', Validators.required],
    });
    this.returnUrl = this.route.snapshot.queryParams['returnUrl'] || '/';

    this.organisationService.getOrganisations().subscribe(organisations => {
      this.organisations = organisations;
    });
  }

  onSubmit() {
    this.submit = true;

    this.loginForm.markAllAsTouched();
    if (this.loginForm.invalid) {
      return;
    }
    this.loading = true;
    this.invalidCredentials = false;
    this.authService
      .login(this.formControls.pesel.value, this.formControls.password.value)
      .subscribe(
        (data) => {
        },
        (error) => {
          this.loading = false;
          this.invalidCredentials = true;
        }
      );
  }
}
