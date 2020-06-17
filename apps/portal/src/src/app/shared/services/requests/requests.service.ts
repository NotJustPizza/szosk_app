import { Injectable } from '@angular/core';
import {HttpClient } from '@angular/common/http';
import {PlatformLocation} from '@angular/common';
import {AuthService} from '../../../auth/services/auth.service';

@Injectable({
  providedIn: 'root',
})
export class RequestsService {
  private backendUrl: string;

  constructor(
    private http: HttpClient,
    private authService: AuthService,
    private location: PlatformLocation) {
     this.backendUrl = (this.location as any).location.origin;
  }

  public getRequestAuthenticated(url) {
    const token = this.authService.currentUser.value.token;
    const options = { headers: {'Authorization': 'Token ' + token} };
    return this.http.get<any>(url, options);
  }

  public postRequestAuthenticated(url, params) {
    const token = this.authService.currentUser.value.token;
    const options = { headers: {'Authorization': 'Token ' + token} };
    return this.http.post<any>(url, params, options);
  }

}
