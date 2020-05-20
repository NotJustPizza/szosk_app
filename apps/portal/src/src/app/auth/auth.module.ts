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
import { EmployeeRegisterComponent } from './components/register/components/employee-register/employee-register';
import { OwnerRegisterComponent } from './components/register/components/owner-register/owner-register';
import { StudentRegisterComponent } from './components/register/components/student-register/student-register.component';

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
    OwnerRegisterComponent,
    StudentRegisterComponent,
    EmployeeCreatesUserComponent,
    UserConfirmsAccountComponent,
    EmployeeRegisterComponent
  ],
  providers: []
})
export class AuthModule { }
