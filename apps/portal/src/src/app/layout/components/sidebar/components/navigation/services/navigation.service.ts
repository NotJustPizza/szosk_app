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

  constructor(private authService: AuthService) {
    for(let menuItem of this.menuItems) {
      let roles = ROUTES_PERMISSIONS.find(x => `/${x.route}` === menuItem.path)?.roles;
      if(roles) {
        menuItem['roles'] = roles.map(x => new SidebarRole(x));
      }
    }
  }

  public getMenuItems() {
    const menuItems = this.menuItems.filter((x) =>
    ROUTES_PERMISSIONS.find(
      (y) => `/${y.route}` === x.path
    ).roles.find((z) => this.currentUser.canSee([z]))
  );

    return menuItems;
  }

  // tslint:disable-next-line: member-ordering
  public menuItems = [
    {
      title: 'Dashboard',
      icon: 'ni-tv-2 text-primary',
      path: `/${APP_ROUTES.dashboard}`,
    },
    {
      title: 'Kursanci',
      icon: 'fa fa-address-book text-blue',
      path: `/${APP_ROUTES.students}`,
    },
    {
      title: 'Pracownicy',
      icon: 'ni-single-02 text-indigo',
      path: `/${APP_ROUTES.employees}`,
    },
    // {
    //   title: 'Pojazdy',
    //   icon: 'fa fa-car text-purple',
    //   path: `/${APP_ROUTES.vehicles}`,
    // },
    {
      title: 'Jazdy',
      icon: 'fa fa-road text-gray',
      path: `/${APP_ROUTES.drives}`,
    },
    {
      title: 'Zapisy na jazdy',
      icon: 'fa fa-road text-gray',
      path: `/${APP_ROUTES.addingDrives}`,
    },
    {
      title: 'Rachunki',
      icon: 'fas fa-receipt text-red',
      path: `/${APP_ROUTES.billings}`,
    },
    {
      title: 'Moje rachunki',
      icon: 'fas fa-receipt text-red',
      path: `/${APP_ROUTES.myBillings}`,
    },
    {
      title: 'Płatności',
      icon: 'fa fa-credit-card text-teal',
      path: `/${APP_ROUTES.payments}`,
    },
    {
      title: 'Moje płatności',
      icon: 'fa fa-credit-card text-teal',
      path: `/${APP_ROUTES.myPayments}`,
    },
    {
      title: 'Kursy',
      icon: 'fa fa-book text-orange',
      path: `/${APP_ROUTES.studentsGroups}`,
    },
    // {
    //   title: 'Wiadomości',
    //   icon: 'fa fa-car text-purple',
    //   path: `/${APP_ROUTES.messages}`,
    // },
  ];
}
