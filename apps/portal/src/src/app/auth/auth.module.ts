import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { LoginComponent } from './components/login/login.component';
import { RouterModule } from '@angular/router';
import { AuthRoutes } from './auth.routing';
import { HttpClientModule } from '@angular/common/http';
import { ReactiveFormsModule, FormsModule } from '@angular/forms';
import { SharedModule } from '../shared/shared.module';
import { EmployeeCreatesUserComponent } from './components/register/components/employee-creates-user/employee-creates-user.component';
import { NgSelectModule } from '@ng-select/ng-select';
import { RegisterComponent } from './components/register/components/register/register.component';
import { UserConfirmsAccountComponent } from './components/register/components/user-confirms-account/user-confirms-account.component';
import { NewPasswordRequestComponent } from './components/register/components/new-password-request/new-password-request.component';
import {NewPasswordComponent} from './components/register/components/new-password/new-password.component';

@NgModule({
  imports: [
    CommonModule,
    HttpClientModule,
    FormsModule,
    ReactiveFormsModule,
    RouterModule.forChild(AuthRoutes),
    SharedModule,
    NgSelectModule
  ],
  declarations: [
    LoginComponent,
    RegisterComponent,
    EmployeeCreatesUserComponent,
    NewPasswordRequestComponent,
    UserConfirmsAccountComponent,
    NewPasswordComponent
  ],
  providers: []
})
export class AuthModule { }
