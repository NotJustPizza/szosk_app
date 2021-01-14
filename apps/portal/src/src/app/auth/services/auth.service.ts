import {Injectable} from '@angular/core';
import {BehaviorSubject, forkJoin} from 'rxjs';
import {Roles, User} from '../models/user';
import {HttpClient} from '@angular/common/http';
import {map} from 'rxjs/operators';
import {CookieService} from 'ngx-cookie-service';
import {Router} from '@angular/router';
import {SESSION_COOKIE_NAME} from 'src/app/config';
import {APP_ROUTES} from 'src/app/main/routes-config/routes-config';
import {PlatformLocation} from '@angular/common';
import {EmployeeRegisterModel} from '../models/employee-register-model';
import {OwnerRegisterModel} from '../models/owner-register-model';
import {StudentRegisterModel} from '../models/student-register-model';
import {Organisation} from '../models/organisation';
import {CalendarService} from '../../shared/services/calendar-service';
import { finalize } from 'rxjs/operators'
import {OrganisationService} from './organisation.service';

const CURRENT_USER = 'currentUser';
@Injectable()
export class AuthService {
  private backendUrl: string;
  public currentUser: BehaviorSubject<User>;

  constructor(
    private http: HttpClient,
    private cookieService: CookieService,
    private router: Router,
    private calendarService: CalendarService,
    private location: PlatformLocation,
    private organisationService: OrganisationService,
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

  public registerOwner(owner: OwnerRegisterModel) {
    const options = { headers: { 'Accept': 'application/json', 'Content-Type': 'application/json' }};
    const params = {
      pesel: owner.pesel,
      password: owner.password,
      name: owner.name,
      surname: owner.surname,
      email: owner.email,
      phone: owner.phone,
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
        work_days: this.calendarService.workingHoursToAPIFormat(owner.organisation.workingHours),
      }
    };
    return this.http
      .post(`${this.backendUrl}/api/v1/actions/registers/owner`, params, options);
  }

  public registerStudent(student: StudentRegisterModel) {
    const options = { headers: { 'Accept': 'application/json', 'Content-Type': 'application/json' }};
    const params = {
      pesel: student.pesel,
      password: student.password,
      name: student.name,
      surname: student.surname,
      email: student.email,
      phone: student.phone,
      location: {
          address1: student.location.street,
          address2: student.location.number,
          zip_code: student.location.code,
          voivodeship: student.location.voivodeship,
          city: student.location.city,
      },
      organisation: student.organisationUuid,
      pkk: student.pkk
    };
    return this.http
      .post(`${this.backendUrl}/api/v1/actions/registers/student`, params, options);
  }

  public registerEmployee(employee: EmployeeRegisterModel) {
    const employeeType = employee.instructor ? 'instructor' : 'employee';
    const options = { headers: { 'Accept': 'application/json', 'Content-Type': 'application/json' }};
    const params = {
      pesel: employee.pesel,
      password: employee.password,
      name: employee.name,
      surname: employee.surname,
      email: employee.email,
      phone: employee.phone,
      organisation: employee.organisationUuid,
      position: employee.position,
      irn: employee.instructorNumber,
      categories: employee.categories
    };
    return this.http
      .post(`${this.backendUrl}/api/v1/actions/registers/${employeeType}`, params, options);
  }

  public activeUserHasProfile(profileName: string) {
    const user = this.currentUser.getValue();
    const options = { headers: {'Authorization': 'Token ' + user.token} };
    const url = `${this.backendUrl}/api/v1/profiles/${profileName}?user=${user.id}&organisation=${this.getCurrentOrganisation().uuid}`;
    return this.http.get<any>(url, options).pipe(
      map((response) => {
      if (response.length === 1) {
        return true;
      }
      return false;
      })
    );
  }

  public isActiveUserOrganisationDirector() {
    const user = this.currentUser.getValue();
    const options = { headers: {'Authorization': 'Token ' + user.token } };
    const url = `${this.backendUrl}/api/v1/user-organisations/?organisation=${this.getCurrentOrganisation().uuid}&user=${user.id}`;
    return this.http.get<any>(url, options).pipe(
      map((response) => {
        return response[0].is_owner;
      })
    );
  }

  public initializeActiveUserRoles() {
    forkJoin([
      this.activeUserHasProfile('students'),
      this.activeUserHasProfile('employees'),
      this.isActiveUserOrganisationDirector()
      ]
    ).subscribe(([student, employee, director]) => {
    const roles: Roles[] = [];
      if (student) {
        roles.push(Roles.Student);
      }
      if (employee) {
        roles.push(Roles.Employee);
        forkJoin([
          this.activeUserHasProfile('instructors'),
        ]
        ).subscribe(([instructor]) => {
          if (instructor) {
            roles.push(Roles.Instructor);
          }
        });
      }
      if (director) {
        roles.push(Roles.Director);
      }
      const user = this.currentUser.getValue();
      user.roles = roles;
      user.temporaryRole = roles[roles.length - 1];
      this.saveUser(user);
      this.router.navigate([`/${APP_ROUTES.dashboard}`]);
    });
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
            user.user,
            new Date(user.expiry),
            user.token,
            username,
            []
          );
          forkJoin([
            this.organisationService.getUserOrganisations(user.user)
            ]
          ).subscribe(([organisations]) => {
            const organisation = organisations[0];
            this.saveUser(currentUser);
            this.saveOrganisation(organisation);
            this.initializeActiveUserRoles();
            this.cookieService.set(SESSION_COOKIE_NAME, 'true');
            return user;
          });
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
	  .pipe(finalize(() => {
        localStorage.removeItem('currentUser');
        this.currentUser.next(null);
        this.router.navigate([`/${APP_ROUTES.login}`]);
      }))
      .subscribe();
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
