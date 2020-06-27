import { Injectable } from '@angular/core';
import {HttpClient } from '@angular/common/http';
import {AuthService} from '../../../auth/services/auth.service';

@Injectable({
  providedIn: 'root',
})
export class RequestsService {

  constructor(
    private http: HttpClient,
    private authService: AuthService) {
  }

  public getRequest(url) {
    const options = { headers: { 'Accept': 'application/json', 'Content-Type': 'application/json' }};
    return this.http.get<any>(url, options);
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

  public putRequestAuthenticated(url, body) {
    const token = this.authService.currentUser.value.token;
    const options = { headers: {'Authorization': 'Token ' + token} };
    return this.http.put<any>(url, body, options);
  }
}
