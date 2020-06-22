import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { LoginComponent } from './components/login/login.component';
import { RouterModule } from '@angular/router';
import { AuthRoutes } from './auth.routing';
import { HttpClientModule } from '@angular/common/http';
import { ReactiveFormsModule, FormsModule } from '@angular/forms';
import { SharedModule } from '../shared/shared.module';
import { NgSelectModule } from '@ng-select/ng-select';
import { RegisterComponent } from './components/register/components/register/register.component';
import { NewPasswordRequestComponent } from './components/register/components/new-password-request/new-password-request.component';
import {NewPasswordComponent} from './components/register/components/new-password/new-password.component';
import {UserLocationComponent} from './components/register/components/register/components/user-location/user-location.component';
import {StudentRegisterComponent} from './components/register/components/register/components/student-register/student-register.component';
import {OwnerRegisterComponent} from './components/register/components/register/components/owner-register/owner-register.component';
import {EmployeeRegisterComponent} from './components/register/components/register/components/employee-register/employee-register.component';
import {UserRegisterComponent} from './components/register/components/register/components/user-register/user-register.component';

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
        UserLocationComponent,
        UserRegisterComponent,
        StudentRegisterComponent,
        OwnerRegisterComponent,
        EmployeeRegisterComponent,
        RegisterComponent,
        NewPasswordRequestComponent,
        NewPasswordComponent
    ],
  exports: [
    UserRegisterComponent,
    StudentRegisterComponent
  ],
    providers: []
})
export class AuthModule { }
