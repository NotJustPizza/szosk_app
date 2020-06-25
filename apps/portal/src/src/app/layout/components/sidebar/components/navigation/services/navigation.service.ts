import { Injectable } from "@angular/core";
import { APP_ROUTES, ROUTES_PERMISSIONS } from "src/app/main/routes-config/routes-config";
import { AuthService } from "src/app/auth/services/auth.service";
import { SidebarRole } from "../../../models/sidebar-role";

@Injectable({
  providedIn: "root",
})
export class NavigationService {
  private currentUser = this.authService.currentUser.value;
  private sidebarRoles = this.currentUser.roles.map((x) => new SidebarRole(x));

  constructor(private authService: AuthService) {}

  public getMenuItems() {
    const menuItems = this.menuItems.filter((x) =>
      ROUTES_PERMISSIONS.find(
        (y) => `/${y.route}` === x.path
      ).roles.find((z) => this.currentUser.roles.find((y) => y === z))
    );

    return menuItems;
  }

  public menuItems = [
    {
      title: 'Dashboard',
      icon: 'ni-tv-2 text-primary',
      path: `/${APP_ROUTES.dashboard}`,
      roles: this.sidebarRoles,
    },
    {
      title: 'Kursanci',
      icon: 'fa fa-address-book text-blue',
      path: `/${APP_ROUTES.students}`,
      roles: this.sidebarRoles,
    },
    {
      title: 'Pracownicy',
      icon: 'ni-single-02 text-indigo',
      path: `/${APP_ROUTES.employees}`,
      roles: this.sidebarRoles,
    },
    {
      title: 'Pojazdy',
      icon: 'fa fa-car text-purple',
      path: `/${APP_ROUTES.vehicles}`,
      roles: this.sidebarRoles,
    },
    {
      title: 'Jazdy',
      icon: 'fa fa-road text-gray',
      path: `/${APP_ROUTES.drives}`,
      roles: this.sidebarRoles,
    },
    {
      title: 'Zapis na jazdy',
      icon: 'fa fa-road text-gray',
      path: `/${APP_ROUTES.addingDrives}`,
      roles: this.sidebarRoles,
    },
    {
      title: 'Płatności',
      icon: 'fa fa-credit-card text-teal',
      path: `/${APP_ROUTES.payments}`,
      roles: this.sidebarRoles,
    },
    {
      title: 'Zajęcia',
      icon: 'fa fa-book text-orange',
      path: `/${APP_ROUTES.lectures}`,
      roles: this.sidebarRoles,
    },
    {
      title: 'Grupy kursantów',
      icon: 'fa fa-book text-orange',
      path: `/${APP_ROUTES.studentsGroups}`,
      roles: this.sidebarRoles,
    },
  ];
}
