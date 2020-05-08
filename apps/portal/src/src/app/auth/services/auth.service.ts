import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { User, Roles } from '../models/user';
import { HttpClient } from '@angular/common/http';
import { map } from 'rxjs/operators';
import { CookieService } from 'ngx-cookie-service';
import { Router } from '@angular/router';
import { SESSION_COOKIE_NAME } from 'src/app/config';
import { APP_ROUTES } from 'src/app/main/routes-config/routes-config';
import { PlatformLocation } from '@angular/common';

const CURRENT_USER = 'currentUser';
@Injectable()
export class AuthService {
  public currentUser: Observable<User>;
  private backendUrl: string;

  constructor(
    private http: HttpClient,
    private cookieService: CookieService,
    private router: Router,
    private location: PlatformLocation
  ) { this.backendUrl = (this.location as any).location.origin; }

  public getCurrentUser(): User {
    const userData = JSON.parse(localStorage.getItem(CURRENT_USER)) as User;
    if (userData == null) {
      return null;
    }

    const user = new User(userData.expiry, userData.token, userData.username, userData.roles as Roles[]);
    user.lastRefreshDate = new Date(user.lastRefreshDate);
    user.expiry = new Date(user.expiry);

    return user;
  }

  public getUser(id: number) {
    // todo
    return new User('', '', '', '');
  }

  public login(username, password) {
    const options = { headers: { 'Content-Type': 'application/json' } };
    const params = {
      username: username,
      password: password,
    };
    localStorage.removeItem(CURRENT_USER);
    return this.http
      .post<any>(`${this.backendUrl}/api/v1/actions/login/`, params, options)
      .pipe(
        map((user) => {
          const currentUser = new User(
            new Date(user.expiry),
            user.token,
            username,
            user.roles ?? [Roles.Student]
          );
          this.saveUser(currentUser);
          this.cookieService.set(SESSION_COOKIE_NAME, 'true');
          return user;
        })
      );
  }

  public extendTokenExpiryDate() {
    const newExpiryDate = new Date();
    newExpiryDate.setHours(newExpiryDate.getHours() + 1);

    const user = this.getCurrentUser();
    user.expiry = newExpiryDate;
    this.saveUser(user);
  }

  public isTokenExpired(expiryDate: Date): boolean {
    if (!expiryDate) {
      return false;
    }

    return !(expiryDate.valueOf() > new Date().valueOf());
  }

  public isSessionEnded(): boolean {
    return this.cookieService.get('SZOSK_SESSION_OPENED') !== 'true';
  }

  public refreshUserData() {
    const user = this.getCurrentUser();
    // todo: need a method from api
    const dataFromApi = user;

    user.username = dataFromApi.username;
    user.lastRefreshDate = new Date();
    this.saveUser(user);
  }

  public logout() {
    return this.http
      .post<any>(`${this.backendUrl}/api/v1/actions/logout/`, {
        params: null,
      })
      .subscribe((response) => {
        localStorage.removeItem('currentUser');
        this.router.navigate([`/${APP_ROUTES.login}`]);
      });
  }

  private saveUser(user: User) {
    localStorage.setItem(CURRENT_USER, JSON.stringify(user));
  }

  public changeRole(roles: number[]) {
    const user = this.getCurrentUser();
    user.roles = roles as Roles[];
    this.saveUser(user);
  }
}
