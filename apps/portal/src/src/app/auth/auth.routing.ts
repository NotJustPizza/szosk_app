import { Routes } from '@angular/router';
import { LoginComponent } from './components/login/login.component';
import { RegisterComponent } from './components/register/register.component';
import { APP_ROUTES } from '../main/routes-config/routes-config';

export const AuthRoutes: Routes = [
    { path: `${APP_ROUTES.register}`, component: RegisterComponent },
    { path: `${APP_ROUTES.login}`, component: LoginComponent }
  ];
