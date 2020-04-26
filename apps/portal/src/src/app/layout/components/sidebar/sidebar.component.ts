import { Component, OnInit } from '@angular/core';
import { Router } from '@angular/router';
import { APP_ROUTES } from 'src/app/config';

declare interface RouteInfo {
    path: string;
    title: string;
    icon: string;
    class: string;
}
export const ROUTES: RouteInfo[] = [
    { path: `/${APP_ROUTES.dashboard}`, title: 'Dashboard',  icon: 'ni-tv-2 text-primary', class: '' },
    { path: `/${APP_ROUTES.students}`, title: 'Kursanci',  icon: 'fa fa-address-book text-blue', class: '' },
    { path: `/${APP_ROUTES.emlpoyees}`, title: 'Pracownicy',  icon: 'ni-single-02 text-indigo', class: '' },
    { path: `/${APP_ROUTES.vehicles}`, title: 'Pojazdy',  icon: 'fa fa-car text-purple', class: '' },
    { path: `/${APP_ROUTES.drives}`, title: 'Jazdy',  icon: 'fa fa-road text-gray', class: '' },
    { path: `/${APP_ROUTES.addingDrives}`, title: 'Zapis na jazdy',  icon:'fa fa-road text-gray', class: '' },
    { path: `/${APP_ROUTES.payments}`, title: 'Płatności',  icon: 'fa fa-credit-card text-teal', class: '' },
    { path: `/${APP_ROUTES.lectures}`, title: 'Zajęcia',  icon: 'fa fa-book text-orange', class: '' }
];

@Component({
  selector: 'app-sidebar',
  templateUrl: './sidebar.component.html',
  styleUrls: ['./sidebar.component.scss']
})
export class SidebarComponent implements OnInit {
  public menuItems: any[];
  public isCollapsed = true;
  public APP_ROUTES = APP_ROUTES;

  constructor(private router: Router) { }

  ngOnInit() {
    this.menuItems = ROUTES.filter(menuItem => menuItem);
    this.router.events.subscribe((event) => {
      this.isCollapsed = true;
   });
  }
}
