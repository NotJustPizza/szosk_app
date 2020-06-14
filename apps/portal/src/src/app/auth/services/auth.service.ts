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

    const user = new User(userData.expiry, userData.token, userData.username, userData.roles as Roles[]);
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
      address_voivodeship: owner.addressVoivodeship,
      address_street: owner.addressStreet,
      address_number: owner.addressNumber,
      address_city: owner.addressCity,
      address_code: owner.addressCode,
      organisation: {
        name: owner.organisation.name,
        default_billing: owner.organisation.defaultBilling,
        address_voivodeship: owner.organisation.addressVoivodeship,
        address_street: owner.organisation.addressStreet,
        address_number: owner.organisation.addressNumber,
        address_city: owner.organisation.addressCity,
        address_code: owner.organisation.addressCode,
        email: owner.organisation.email,
        phone: owner.organisation.phone,
        nip: owner.organisation.nip,
        workingHoursFrom: owner.organisation.workingHoursFrom,
        workingHoursTo: owner.organisation.workingHoursTo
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
      address_voivodeship: student.addressVoivodeship,
      address_street: student.addressStreet,
      address_number: student.addressNumber,
      address_city: student.addressCity,
      address_code: student.addressCode,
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
      address_voivodeship: employee.addressVoivodeship,
      address_street: employee.addressStreet,
      address_number: employee.addressNumber,
      address_city: employee.addressCity,
      address_code: employee.addressCode,
      organisation_uuid: employee.organisationUuid,
      position: employee.position,
      irn: employee.instructorNumber,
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
    return JSON.parse(this.cookieService.get('organisation')) as Organisation;
  }

  public changeRole(roles: number[]) {
    this.currentUser.subscribe(user => {
      user.roles = roles as Roles[];
      this.saveUser(user);
    });
  }
}
