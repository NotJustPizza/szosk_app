import { Component, OnInit } from '@angular/core';
import { Router } from '@angular/router';
import { Roles, User } from 'src/app/auth/models/user';
import { AuthService } from 'src/app/auth/services/auth.service';
import { APP_ROUTES, ROUTES_PERMISSIONS, STAFF_PERMISSIONS, ANY_ROLE_PERMISSIONS } from 'src/app/main/routes-config/routes-config';
import { OrganisationService } from 'src/app/auth/services/organisation.service';
import { Organisation } from 'src/app/auth/models/organisation';
import { SidebarRole } from './models/sidebar-role';

declare interface RouteInfo {
  path: string;
  title: string;
  icon: string;
  rolesAllowed: Roles[];
}

export const ROUTES: RouteInfo[] = [
  {
    path: `/${APP_ROUTES.dashboard}`,
    title: 'Dashboard',
    icon: 'ni-tv-2 text-primary',
    rolesAllowed: STAFF_PERMISSIONS,
  },
  {
    path: `/${APP_ROUTES.students}`,
    title: 'Kursanci',
    icon: 'fa fa-address-book text-blue',
    rolesAllowed: STAFF_PERMISSIONS,
  },
  {
    path: `/${APP_ROUTES.emlpoyees}`,
    title: 'Pracownicy',
    icon: 'ni-single-02 text-indigo',
    rolesAllowed: [Roles.Director, Roles.Employee],
  },
  {
    path: `/${APP_ROUTES.vehicles}`,
    title: 'Pojazdy',
    icon: 'fa fa-car text-purple',
    rolesAllowed: STAFF_PERMISSIONS,
  },
  {
    path: `/${APP_ROUTES.drives}`,
    title: 'Jazdy',
    icon: 'fa fa-road text-gray',
    rolesAllowed: ANY_ROLE_PERMISSIONS,
  },
  {
    path: `/${APP_ROUTES.addingDrives}`,
    title: 'Zapis na jazdy',
    icon: 'fa fa-road text-gray',
    rolesAllowed: [Roles.Student],
  },
  {
    path: `/${APP_ROUTES.payments}`,
    title: 'Płatności',
    icon: 'fa fa-credit-card text-teal',
    rolesAllowed: ANY_ROLE_PERMISSIONS,
  },
  {
    path: `/${APP_ROUTES.lectures}`,
    title: 'Zajęcia',
    icon: 'fa fa-book text-orange',
    rolesAllowed: ANY_ROLE_PERMISSIONS,
  },
  {
    path: `/${APP_ROUTES.studentsGroups}`,
    title: 'Grupy kursantów',
    icon: 'fa fa-book text-orange',
    rolesAllowed: STAFF_PERMISSIONS,
  },
];

@Component({
  selector: 'app-sidebar',
  templateUrl: './sidebar.component.html',
  styleUrls: ['./sidebar.component.scss'],
})
export class SidebarComponent implements OnInit {
  public menuItems: any[];
  public isCollapsed = true;
  public APP_ROUTES = APP_ROUTES;
  public currentUserRoles: Roles[];
  public menuItems2: any[];
  public organisations: Organisation[];
  public currentUser: User;

  constructor(
    private router: Router,
    private authService: AuthService,
    private organisationService: OrganisationService) {}

  ngOnInit() {
    this.organisationService.getOrganisations().subscribe(organisations => {
      this.organisations = organisations;
    });
    this.currentUser = this.authService.getCurrentUser();
    this.currentUserRoles = this.authService.getCurrentUser().roles;
    this.menuItems = ROUTES
      .filter(x =>
        ROUTES_PERMISSIONS.find(y => `/${y.route}` === x.path).roles
          .find(z => this.currentUserRoles.find(y => y === z)));

    this.menuItems2 = [
      {
        title: 'Dashboard',
        icon: 'ni-tv-2 text-primary',
        path: `/${APP_ROUTES.dashboard}`,
        roles: this.getAllRoles(`/${APP_ROUTES.dashboard}`)
      },
      {
        title: 'Kursanci',
        icon: 'fa fa-address-book text-blue',
        path: `/${APP_ROUTES.students}`,
        roles: this.getAllRoles(`/${APP_ROUTES.students}`)
      },
      {
        title: 'Pracownicy',
        icon: 'ni-single-02 text-indigo',
        path: `/${APP_ROUTES.emlpoyees}`,
        roles: this.getAllRoles(`/${APP_ROUTES.emlpoyees}`),
      },
      {
        title: 'Pojazdy',
        icon: 'fa fa-car text-purple',
        path: `/${APP_ROUTES.vehicles}`,
        roles: this.getAllRoles(`/${APP_ROUTES.vehicles}`),
      },
      {
        title: 'Jazdy',
        icon: 'fa fa-road text-gray',
        path: `/${APP_ROUTES.drives}`,
        roles: this.getAllRoles(`/${APP_ROUTES.drives}`),
      },
      {
        title: 'Zapis na jazdy',
        icon: 'fa fa-road text-gray',
        path: `/${APP_ROUTES.addingDrives}`,
        roles: this.getAllRoles(`/${APP_ROUTES.addingDrives}`)
      },
      {
        title: 'Płatności',
        icon: 'fa fa-credit-card text-teal',
        path: `/${APP_ROUTES.payments}`,
        roles: this.getAllRoles(`/${APP_ROUTES.payments}`),
      },
      {
        title: 'Zajęcia',
        icon: 'fa fa-book text-orange',
        path: `/${APP_ROUTES.lectures}`,
        roles: this.getAllRoles(`/${APP_ROUTES.lectures}`),
      },
      {
        title: 'Grupy kursantów',
        icon: 'fa fa-book text-orange',
        path: `/${APP_ROUTES.studentsGroups}`,
        roles: this.getAllRoles(`/${APP_ROUTES.studentsGroups}`),
      },
    ];
    this.menuItems2 = this.menuItems2
      .filter(x =>
        ROUTES_PERMISSIONS.find(y => `/${y.route}` === x.path).roles
          .find(z => this.currentUserRoles.find(y => y === z)));

    this.router.events.subscribe((event) => {
      this.isCollapsed = true;
    });
  }

  private getAllRoles(path) {
    const roles = this.currentUser.roles.map(x => new SidebarRole(x));
    // const roles = [
    //   {
    //     name: 'Dyrektor',
    //     role: Roles.Director,
    //   },
    //   {
    //     name: 'Pracownik',
    //     role: Roles.Employee,
    //   },
    //   {
    //     name: 'Instruktor',
    //     role: Roles.Instructor
    //   },
    //   {
    //     name: 'Kursant',
    //     role: Roles.Student
    //   }
    // ];

    const items = [];

    for(let role of roles) {
      if(this.currentUserRoles.includes(role.role)) {
        items.push(
          {
            name: role.name,
           // path: path,
            roleAllowed: role.role
          }
        );
      }
    }

    return items;
  }

  public addActive(role) {
    for(let menuItem of this.menuItems2) {
      for(let role of menuItem.roles) {
        role.active = false;
      }
    }
    role.active = true;
  }

  public changeOrganisation(organisation: Organisation) {
    this.currentUser.organisation = organisation;
    this.authService.saveUser(this.currentUser);
  }

  public setTemporaryRole(role: Roles, path: string) {
    this.currentUser.temporaryRole = role;
    this.authService.saveUser(this.currentUser);
    debugger;
    this.router.navigate([path]).then(() => {
      window.location.reload();
    });
  }
}
