import { Routes } from '@angular/router';
import { LoginComponent } from './components/login/login.component';
import { APP_ROUTES } from '../main/routes-config/routes-config';
import { EmployeeCreatesUserComponent } from './components/register/components/employee-creates-user/employee-creates-user.component';
import { RegisterComponent } from './components/register/components/register/register.component';

export const AuthRoutes: Routes = [
    { path: `${APP_ROUTES.register}`, component: RegisterComponent },
    { path: `${APP_ROUTES.login}`, component: LoginComponent },
    { path: `${APP_ROUTES.employeeCreatesUser}`, component: EmployeeCreatesUserComponent }
  ];
