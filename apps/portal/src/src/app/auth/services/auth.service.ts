import { Injectable } from '@angular/core';
import { BehaviorSubject, Observable } from 'rxjs';
import { User } from '../models/user';
import { HttpClient } from '@angular/common/http';
import { map } from 'rxjs/operators';

@Injectable({ providedIn: 'root' })
export class AuthService {
  private currentUserSubject: BehaviorSubject<User>;
  public currentUser: Observable<User>;

  constructor(private http: HttpClient) {
    this.currentUserSubject = new BehaviorSubject<User>(
      JSON.parse(localStorage.getItem('currentUser'))
    );
    this.currentUser = this.currentUserSubject.asObservable();
  }

  public get currentUserValue(): User {
    debugger;
    return this.currentUserSubject.getValue();
  }

  login(username, password) {
    const options = {headers: {'Content-Type': 'application/json'}};
    const params = {
      'username': username,
      'password': password
    };
    return this.http
      .post<any>(`http://localhost:8000/api/v1/actions/login/`, params, options)
      .pipe(
        map((user) => {
          // store user details and jwt token in local storage to keep user logged in between page refreshes
          const currentUser = new User(user.expiry, user.token, username);
          localStorage.setItem('currentUser', JSON.stringify(currentUser));
          debugger;
          this.currentUserSubject.next(user);
          return user;
        })
      );
  }

  logout() {
    // remove user from local storage and set current user to null
    localStorage.removeItem('currentUser');
    this.currentUserSubject.next(null);
  }
}
