import { Component, OnInit } from '@angular/core';
import { Router } from '@angular/router';
import { Roles } from 'src/app/auth/models/user';
import { AuthService } from 'src/app/auth/services/auth.service';
import { APP_ROUTES, ROUTES_PERMISSIONS, STAFF_PERMISSIONS, ANY_ROLE_PERMISSIONS } from 'src/app/main/routes-config/routes-config';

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

  constructor(private router: Router, private authService: AuthService) {}

  ngOnInit() {
    this.currentUserRoles = this.authService.getCurrentUser().roles;
    this.menuItems = ROUTES
      .filter(x =>
        ROUTES_PERMISSIONS.find(y => `/${y.route}` === x.path).roles
          .find(z => this.currentUserRoles.find(y => y === z)));



    this.menuItems2 = [
      {
        title: 'Dashboard',
        icon: 'ni-tv-2 text-primary',
        roles: this.getAllRoles(`/${APP_ROUTES.dashboard}`)
      },
      {
        title: 'Kursanci',
        icon: 'fa fa-address-book text-blue',
        roles: this.getAllRoles(`/${APP_ROUTES.students}`)
      },
      {
        title: 'Pracownicy',
        icon: 'ni-single-02 text-indigo',
        roles: this.getAllRoles(`/${APP_ROUTES.emlpoyees}`),
      },
      {
        title: 'Pojazdy',
        icon: 'fa fa-car text-purple',
        roles: this.getAllRoles(`/${APP_ROUTES.vehicles}`),
      },
      {
        title: 'Jazdy',
        icon: 'fa fa-road text-gray',
        roles: this.getAllRoles(`/${APP_ROUTES.drives}`),
      },
      {
        title: 'Zapis na jazdy',
        icon: 'fa fa-road text-gray',
        roles: this.getAllRoles(`/${APP_ROUTES.addingDrives}`)
      },
      {
        title: 'Płatności',
        icon: 'fa fa-credit-card text-teal',
        roles: this.getAllRoles(`/${APP_ROUTES.payments}`),
      },
      {
        title: 'Zajęcia',
        icon: 'fa fa-book text-orange',
        roles: this.getAllRoles(`/${APP_ROUTES.lectures}`),
      },
      {
        title: 'Grupy kursantów',
        icon: 'fa fa-book text-orange',
        roles: this.getAllRoles(`/${APP_ROUTES.studentsGroups}`),
      },
    ];

    this.router.events.subscribe((event) => {
      this.isCollapsed = true;
    });
  }

  private getAllRoles(path) {
    const roles = [
      {
        name: 'Dyrektor',
        role: Roles.Director,
      },
      {
        name: 'Pracownik',
        role: Roles.Employee,
      },
      {
        name: 'Instruktor',
        role: Roles.Instructor
      },
      {
        name: 'Kursant',
        role: Roles.Student
      }
    ];

    const items = [];

    for(let role of roles) {
      if(this.currentUserRoles.includes(role.role)) {
        items.push(
          {
            name: role.name,
            path: path,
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
}
