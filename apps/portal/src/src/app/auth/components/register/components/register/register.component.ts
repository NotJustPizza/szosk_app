import { Component } from '@angular/core';

import { APP_ROUTES } from 'src/app/main/routes-config/routes-config';
@Component({
  selector: 'app-register',
  templateUrl: './register.component.html',
  styleUrls: ['./register.component.scss'],
})
export class RegisterComponent {
  public APP_ROUTES = APP_ROUTES;
  constructor() {}
}
