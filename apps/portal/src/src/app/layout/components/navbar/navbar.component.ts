import { Component, OnInit, ElementRef, OnDestroy } from '@angular/core';
import { Location } from '@angular/common';
import { Router } from '@angular/router';
import { AuthService } from '../../../auth/services/auth.service';
import { RouteConfig, APP_ROUTES, ROUTES_PERMISSIONS } from 'src/app/main/routes-config/routes-config';
import { Subscription } from 'rxjs';

@Component({
  selector: 'app-navbar',
  templateUrl: './navbar.component.html',
  styleUrls: ['./navbar.component.scss'],
})
export class NavbarComponent implements OnInit, OnDestroy {
  public focus;
  public listTitles: RouteConfig[];
  public location: Location;
  public username: string;
  public APP_ROUTES = APP_ROUTES;

  private currentUserSubscription: Subscription;

  constructor(
    location: Location,
    private router: Router,
    private authService: AuthService
  ) {
    this.location = location;
  }

  ngOnDestroy(): void {
    if(this.currentUserSubscription) {
      this.currentUserSubscription.unsubscribe();
    }
  }

  ngOnInit() {
    this.listTitles = ROUTES_PERMISSIONS.filter((listTitle) => listTitle);

    this.currentUserSubscription = this.authService.currentUser.subscribe((user) => {
      this.username = user?.username;
    });
  }

  getTitle() {
    let title = this.location.prepareExternalUrl(this.location.path());
    if (title.startsWith('#/')) {
      title = title.substring(2);
    }
    const matches = title.match(/\d+$/);
    if (matches) {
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
