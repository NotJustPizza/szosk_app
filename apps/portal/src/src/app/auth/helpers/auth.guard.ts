import { Injectable } from '@angular/core';
import {
  Router,
  CanActivate,
  ActivatedRouteSnapshot,
  RouterStateSnapshot,
} from '@angular/router';
import { AuthService } from '../services/auth.service';
import { APP_ROUTES, ROUTES_PERMISSIONS } from 'src/app/main/routes-config/routes-config';
import { isNumber } from 'util';

@Injectable({ providedIn: 'root' })
export class AuthGuard implements CanActivate {
  constructor(private router: Router, private authService: AuthService) {}

  canActivate(route: ActivatedRouteSnapshot, state: RouterStateSnapshot) {
    const currentUser = this.authService.currentUser.value;

    if (!currentUser || this.authService.isTokenExpired(currentUser.expiry) || this.authService.isSessionEnded()) {
	  localStorage.removeItem('currentUser');
      this.authService.saveUser(null);
      this.router.navigate([`/${APP_ROUTES.login}`], {
        queryParams: { returnUrl: state.url },
      });
    }

    if(state.url != `/${APP_ROUTES.userProfile}` && !this.authService.getCurrentOrganisation()) {
      this.router.navigate([`/${APP_ROUTES.userProfile}`]);
      return;
    }
    let url = state.url.substring(1);

    while(!isNaN(parseInt(url[url.length - 1]))) {
      url = url.slice(0, -1);
    }

    if(url.endsWith('/')) {
      url = url.slice(0, -1);
    }

    const routePermissions = ROUTES_PERMISSIONS.find(x => x.route === url);

    if (routePermissions && !currentUser.canSee(routePermissions.roles)) {
      this.router.navigate([`/${APP_ROUTES.dashboard}`]);
      return;
    }

    return true;
  }

  canActivateChild(route: ActivatedRouteSnapshot, state: RouterStateSnapshot) {
    return this.canActivate(route, state);
 }
}
