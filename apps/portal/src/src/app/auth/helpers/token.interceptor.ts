import { Injectable } from '@angular/core';
import {
  HttpRequest,
  HttpHandler,
  HttpEvent,
  HttpInterceptor,
} from '@angular/common/http';
import { Observable } from 'rxjs';
import { AuthService } from '../services/auth.service';
import { User } from '../models/user';
import { REFRESH_PERIOD } from 'src/app/config';

@Injectable()
export class TokenInterceptor implements HttpInterceptor {
  constructor(private authService: AuthService) {}

  intercept(
    request: HttpRequest<any>,
    next: HttpHandler
  ): Observable<HttpEvent<any>> {
      const currentUser = this.authService.currentUser.value;
      if (currentUser && currentUser.token) {
        this.refreshTokenAndUser(currentUser);
        request = request.clone({
          setHeaders: {
            Authorization: `Token ${currentUser.token}`,
          },
        });
      }

    return next.handle(request);
  }

  private refreshTokenAndUser(user: User) {
    this.authService.extendTokenExpiryDate();

    if (this.isRefreshNeeded(user.lastRefreshDate)) {
      this.authService.refreshUserData();
    }
  }

  private isRefreshNeeded(lastRefreshDate: Date): Boolean {
    const dateNow = new Date();

    if (this.diffInMinutes(dateNow, lastRefreshDate) > REFRESH_PERIOD) {
      return true;
    }
    return false;
  }

  private diffInMinutes(date1, date2) {
    let diff = (date1.getTime() - date2.getTime()) / 1000;
    diff /= 60;

    return Math.abs(Math.round(diff));
  }
}
