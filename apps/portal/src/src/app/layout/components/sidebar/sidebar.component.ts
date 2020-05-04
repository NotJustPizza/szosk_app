import { Component, OnInit } from '@angular/core';
import { Router } from '@angular/router';
import { APP_ROUTES, ROUTES_PERMISSIONS } from 'src/app/config';
import { Roles } from 'src/app/auth/models/user';
import { AuthService } from 'src/app/auth/services/auth.service';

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
    rolesAllowed: [Roles.Director, Roles.Employee, Roles.Instructor],
  },
  {
    path: `/${APP_ROUTES.courses}`,
    title: 'Kursy',
    icon: 'ni-tv-2 text-primary',
    rolesAllowed: [Roles.Director, Roles.Employee, Roles.Instructor, Roles.Student],
  },
  {
    path: `/${APP_ROUTES.students}`,
    title: 'Kursanci',
    icon: 'fa fa-address-book text-blue',
    rolesAllowed: [Roles.Director, Roles.Employee, Roles.Instructor],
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
    rolesAllowed: [Roles.Director, Roles.Employee, Roles.Instructor],
  },
  {
    path: `/${APP_ROUTES.drives}`,
    title: 'Jazdy',
    icon: 'fa fa-road text-gray',
    rolesAllowed: [
      Roles.Director,
      Roles.Employee,
      Roles.Instructor,
      Roles.Student,
    ],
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
    rolesAllowed: [
      Roles.Director,
      Roles.Employee,
      Roles.Instructor,
      Roles.Student,
    ],
  },
  {
    path: `/${APP_ROUTES.lectures}`,
    title: 'Zajęcia',
    icon: 'fa fa-book text-orange',
    rolesAllowed: [
      Roles.Director,
      Roles.Employee,
      Roles.Instructor,
      Roles.Student,
    ],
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
  public currentUserRole: Roles;

  constructor(private router: Router, public authService: AuthService) {}

  ngOnInit() {
    const currentUserRole = this.authService.getCurrentUser().role;

    this.menuItems = ROUTES.filter(x => ROUTES_PERMISSIONS.find(y => `/${y.route}` === x.path).roles.includes(currentUserRole));
    this.router.events.subscribe((event) => {
      this.isCollapsed = true;
    });
  }
}
