import { Component, OnInit, OnDestroy } from '@angular/core';
import { AuthService } from '../../services/auth.service';
import { Router, ActivatedRoute } from '@angular/router';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { first } from 'rxjs/operators';

@Component({
  selector: 'app-login',
  templateUrl: './login.component.html',
  styleUrls: ['./login.component.scss']
})
export class LoginComponent implements OnInit, OnDestroy {
  public loginForm: FormGroup;
  public loading = false;
  returnUrl: string;

  constructor(
    private formBuilder: FormBuilder,
    private authService: AuthService,
    private router: Router,
    private route: ActivatedRoute
  ) {
    if (this.authService.currentUserValue) {
      this.router.navigate(['/']);
    }
  }

  get formControls() { return this.loginForm.controls; }

  ngOnInit() {
    this.loginForm = this.formBuilder.group({
      username: ['', Validators.required],
      password: ['', Validators.required]
    });
    this.returnUrl = '/dashboard'; //this.route.snapshot.queryParams['returnUrl'] || '/';
  }

  onSubmit() {
    debugger;
   // this.submitted = true;

    // reset alerts on submit
   // this.alertService.clear();

    // stop here if form is invalid

    if (this.loginForm.invalid) {
      return;
    }
    this.loading = true;
    this.authService.login(this.formControls.username.value, this.formControls.password.value)
      .pipe(first())
      .subscribe(
        data => {
          debugger;

            this.router.navigate([this.returnUrl]);
        },
        error => {
            // this.alertService.error(error);

            this.loading = false;
        }
      );
}

  ngOnDestroy() {}

}
