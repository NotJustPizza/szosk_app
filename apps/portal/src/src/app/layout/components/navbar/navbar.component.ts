import { Component, OnInit, ElementRef } from '@angular/core';
import { ROUTES } from '../sidebar/sidebar.component';
import { Location } from '@angular/common';
import { Router } from '@angular/router';
import { AuthService } from '../../../auth/services/auth.service';
import { APP_ROUTES, ROUTES_PERMISSIONS, RouteConfig } from 'src/app/config';

@Component({
  selector: 'app-navbar',
  templateUrl: './navbar.component.html',
  styleUrls: ['./navbar.component.scss'],
})
export class NavbarComponent implements OnInit {
  public focus;
  public listTitles: RouteConfig[];
  public location: Location;
  public username: string;
  public APP_ROUTES = APP_ROUTES;

  constructor(
    location: Location,
    private router: Router,
    private authService: AuthService
  ) {
    this.location = location;
  }

  ngOnInit() {
    this.listTitles = ROUTES_PERMISSIONS.filter((listTitle) => listTitle);
    this.username = this.authService.getCurrentUser().username;
  }

  getTitle() {
    let title = this.location.prepareExternalUrl(this.location.path());
    if (title.startsWith('#/')) {
      title = title.substring(2);
    }
    const matches = title.match(/\d+$/);
    if(matches) {
      title = title.substring(0, title.length - matches[0].length - 1);
    }

    for (let item = 0; item < this.listTitles.length; item++) {
      if (this.listTitles[item].route === title) {
        return this.listTitles[item].name;
      }
    }
    return 'Dashboard';
  }

  logout() {
    this.authService.logout();
  }
}
