import { Routes } from '@angular/router';
import { LoginComponent } from './components/login/login.component';
import { APP_ROUTES } from '../main/routes-config/routes-config';
import { EmployeeCreatesUserComponent } from './components/register/components/employee-creates-user/employee-creates-user.component';
import { RegisterComponent } from './components/register/components/register/register.component';
import { UserConfirmsAccountComponent } from './components/register/components/user-confirms-account/user-confirms-account.component';
import { EmployeeRegisterComponent } from './components/register/components/employee-register/employee-register';
import { OwnerRegisterComponent } from './components/register/components/owner-register/owner-register';
import { StudentRegisterComponent } from './components/register/components/student-register/student-register.component';

export const AuthRoutes: Routes = [
    { path: `${APP_ROUTES.register}`, component: RegisterComponent },
    { path: `${APP_ROUTES.studentRegister}`, component: StudentRegisterComponent },
    { path: `${APP_ROUTES.employeeRegister}`, component: EmployeeRegisterComponent },
    { path: `${APP_ROUTES.ownerRegister}`, component: OwnerRegisterComponent },
    { path: `${APP_ROUTES.login}`, component: LoginComponent },
    { path: `${APP_ROUTES.employeeCreatesUser}`, component: EmployeeCreatesUserComponent },
    { path: `${APP_ROUTES.newPassword}`, component: UserConfirmsAccountComponent }
  ];
