import { Component, OnInit } from '@angular/core';
import { Router } from '@angular/router';

declare interface RouteInfo {
    path: string;
    title: string;
    icon: string;
    class: string;
}
export const ROUTES: RouteInfo[] = [
    { path: '/dashboard', title: 'Dashboard',  icon: 'ni-tv-2 text-primary', class: '' },
    { path: '/kursanci', title: 'Kursanci',  icon: 'fa fa-address-book text-blue', class: '' },
    { path: '/pracownicy', title: 'Pracownicy',  icon: 'ni-single-02 text-indigo', class: '' },
    { path: '/pojazdy', title: 'Pojazdy',  icon: 'fa fa-car text-purple', class: '' },
    { path: '/jazdy', title: 'Jazdy',  icon: 'fa fa-road text-gray', class: '' },
    { path: '/dodawanieJazd', title: 'Zapis na jazdy',  icon:'fa fa-road text-gray', class: '' },
    { path: '/platnosci', title: 'Płatności',  icon: 'fa fa-credit-card text-teal', class: '' },
    { path: '/zajecia', title: 'Zajęcia',  icon: 'fa fa-book text-orange', class: '' },
    { path: '/user-profile', title: 'Profil użytkownika',  icon:'ni-single-02 text-yellow', class: '' },
    { path: '/login', title: 'Logowanie',  icon:'ni-key-25 text-info', class: '' },
    { path: '/register', title: 'Rejestracja',  icon:'ni-circle-08 text-pink', class: '' },
];

@Component({
  selector: 'app-sidebar',
  templateUrl: './sidebar.component.html',
  styleUrls: ['./sidebar.component.scss']
})
export class SidebarComponent implements OnInit {

  public menuItems: any[];
  public isCollapsed = true;

  constructor(private router: Router) { }

  ngOnInit() {
    this.menuItems = ROUTES.filter(menuItem => menuItem);
    this.router.events.subscribe((event) => {
      this.isCollapsed = true;
   });
  }
}
