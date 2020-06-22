import { Injectable } from '@angular/core';
import { Observable, BehaviorSubject } from 'rxjs';
import { User, Roles } from '../models/user';
import { HttpClient, HttpResponse } from '@angular/common/http';
import { map } from 'rxjs/operators';
import { CookieService } from 'ngx-cookie-service';
import { Router } from '@angular/router';
import { SESSION_COOKIE_NAME } from 'src/app/config';
import { APP_ROUTES } from 'src/app/main/routes-config/routes-config';
import { PlatformLocation } from '@angular/common';
import { EmployeeRegisterModel } from '../models/employee-register-model';
import { OwnerRegisterModel } from '../models/owner-register-model';
import { StudentRegisterModel } from '../models/student-register-model';
import { Organisation } from '../models/organisation';

const CURRENT_USER = 'currentUser';
@Injectable()
export class AuthService {
  private backendUrl: string;
  public currentUser: BehaviorSubject<User>;

  constructor(
    private http: HttpClient,
    private cookieService: CookieService,
    private router: Router,
    private location: PlatformLocation
  ) {
     this.backendUrl = (this.location as any).location.origin;
     this.currentUser = new BehaviorSubject<User>(this.getCurrentUser());
    }

  private getCurrentUser(): User {
    const userData = JSON.parse(localStorage.getItem(CURRENT_USER)) as User;
    if (userData == null) {
      return null;
    }

    const user = new User(userData.id, userData.expiry, userData.token, userData.username, userData.roles as Roles[]);
    user.lastRefreshDate = new Date(user.lastRefreshDate);
    user.expiry = new Date(user.expiry);
    user.temporaryRole = userData.temporaryRole;
    return user;
  }

  public registerOwner(owner: OwnerRegisterModel, captchaToken) {
    const options = { headers: { 'Accept': 'application/json', 'Content-Type': 'application/json' }};
    const params = {
      pesel: owner.pesel,
      password: owner.password,
      name: owner.name,
      surname: owner.surname,
      email: owner.email,
      phone: owner.phone,
      primary_location: {
          address1: owner.location.street,
          address2: owner.location.number,
          zip_code: owner.location.code,
          voivodeship: owner.location.voivodeship,
          city: owner.location.city,
      },
      workingHours: owner.workingHours,
      organisation: {
        name: owner.organisation.name,
        default_billing: owner.organisation.defaultBilling,
        primary_location: {
          address1: owner.organisation.location.street,
          address2: owner.organisation.location.number,
          zip_code: owner.organisation.location.code,
          voivodeship: owner.organisation.location.voivodeship,
          city: owner.organisation.location.city,
        },
        email: owner.organisation.email,
        phone: owner.organisation.phone,
        nip: owner.organisation.nip,
        categories: owner.organisation.categories,
        workingHours: owner.organisation.workingHours,
      },
      captcha_token: captchaToken
    };
    return this.http
      .post(`${this.backendUrl}/api/v1/actions/registers/owner`, params, options);
  }

  public registerStudent(student: StudentRegisterModel, captchaToken) {
    const options = { headers: { 'Accept': 'application/json', 'Content-Type': 'application/json' }};
    const params = {
      pesel: student.pesel,
      password: student.password,
      name: student.name,
      surname: student.surname,
      email: student.email,
      phone: student.phone,
      primary_location: {
          address1: student.location.street,
          address2: student.location.number,
          zip_code: student.location.code,
          voivodeship: student.location.voivodeship,
          city: student.location.city,
      },
      organisation_uuid: student.organisationUuid,
      pkk: student.pkk,
      captcha_token: captchaToken
    };
    return this.http
      .post(`${this.backendUrl}/api/v1/actions/registers/student`, params, options);
  }

  public registerEmployee(employee: EmployeeRegisterModel, captchaToken) {
    const employeeType = employee.instructor ? 'instructor' : 'employee';
    const options = { headers: { 'Accept': 'application/json', 'Content-Type': 'application/json' }};
    const params = {
      pesel: employee.pesel,
      password: employee.password,
      name: employee.name,
      surname: employee.surname,
      email: employee.email,
      phone: employee.phone,
      primary_location: {
          address1: employee.location.street,
          address2: employee.location.number,
          zip_code: employee.location.code,
          voivodeship: employee.location.voivodeship,
          city: employee.location.city,
      },
      organisation_uuid: employee.organisationUuid,
      position: employee.position,
      irn: employee.instructorNumber,
      categories: employee.categories,
      workingHours: employee.workingHours,
      captcha_token: captchaToken
    };
    return this.http
      .post(`${this.backendUrl}/api/v1/actions/registers/${employeeType}`, params, options);
  }

  public login(username, password, captchaToken, organisation) {
    const options = { headers: { 'Content-Type': 'application/json' } };
    const params = {
      username: username,
      password: password,
      captcha_token: captchaToken,
    };
    localStorage.removeItem(CURRENT_USER);
    return this.http
      .post<any>(`${this.backendUrl}/api/v1/actions/login/`, params, options)
      .pipe(
        map((user) => {
          const currentUser = new User(
            user.user,
            new Date(user.expiry),
            user.token,
            username,
            user.roles ?? [Roles.Student]
          );
          this.saveOrganisation(organisation);

          this.saveUser(currentUser);
          this.cookieService.set(SESSION_COOKIE_NAME, 'true');
          return user;
        })
      );
  }

  public extendTokenExpiryDate() {
    const newExpiryDate = new Date();
    newExpiryDate.setHours(newExpiryDate.getHours() + 1);
    const user = this.currentUser.value;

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
    const user = this.currentUser.value;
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
        this.currentUser.next(null);
        this.router.navigate([`/${APP_ROUTES.login}`]);
      });
  }

  public requestNewPasssword(emailOrPesel: string) {
    const options = { headers: { 'Accept': 'application/json', 'Content-Type': 'application/json' }};
    let params;
    if (emailOrPesel.includes('@')) {
      params = {
        email: emailOrPesel
      };
    } else {
      params = {
        pesel: emailOrPesel
      };
    }
    return this.http
      .post(`${this.backendUrl}/api/v1/actions/password/reset/`, params, options);
  }

    public newPasssword(password: string, token: string) {
      const options = { headers: { 'Accept': 'application/json', 'Content-Type': 'application/json' }};
      const params = {
        'password': password
      };
      return this.http
        .post(`${this.backendUrl}/api/v1/actions/password/new/${token}`, params, options);
  }

  public saveUser(user: User) {
    localStorage.setItem(CURRENT_USER, JSON.stringify(user));
    this.currentUser.next(user);
  }

  public saveOrganisation(organisation: Organisation) {
    this.cookieService.set('organisation', JSON.stringify(organisation), 0);
  }

  public getCurrentOrganisation(): Organisation {
    const organisation = this.cookieService.get('organisation');
    if (!organisation) {
      return null;
    }
    return JSON.parse(organisation) as Organisation;
  }

  public changeRole(roles: number[]) {
    this.currentUser.subscribe(user => {
      user.roles = roles as Roles[];
      this.saveUser(user);
    });
  }
}
