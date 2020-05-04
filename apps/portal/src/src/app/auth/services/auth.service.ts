import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { User } from '../models/user';
import { HttpClient } from '@angular/common/http';
import { map } from 'rxjs/operators';
import { CookieService } from 'ngx-cookie-service';
import { Router } from '@angular/router';
import { BACKEND_URL, SESSION_COOKIE_NAME, APP_ROUTES } from 'src/app/config';

const CURRENT_USER = 'currentUser';
@Injectable()
export class AuthService {
  public currentUser: Observable<User>;

  constructor(
    private http: HttpClient,
    private cookieService: CookieService,
    private router: Router
  ) {}

  public getCurrentUser(): User {
    const userData = JSON.parse(localStorage.getItem(CURRENT_USER)) as User;
    if (userData == null) {
      return null;
    }
    const user = new User(userData.expiry, userData.token, userData.username);
    user.lastRefreshDate = new Date(user.lastRefreshDate);
    user.expiry = new Date(user.expiry);

    return user;
  }

  public login(username, password) {
    const options = { headers: { 'Content-Type': 'application/json' } };
    const params = {
      username: username,
      password: password,
    };
    localStorage.removeItem(CURRENT_USER);
    return this.http
      .post<any>(`${BACKEND_URL}/api/v1/actions/login/`, params, options)
      .pipe(
        map((user) => {
          const currentUser = new User(
            new Date(user.expiry),
            user.token,
            username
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
      .post<any>(`${BACKEND_URL}/api/v1/actions/logout/`, {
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
}
