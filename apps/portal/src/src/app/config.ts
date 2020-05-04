import { Roles, STAFF_PERMISSIONS, ANY_ROLE_PERMISSIONS } from "./auth/models/user";

export const BACKEND_URL = 'http://localhost:8000';
export const REFRESH_PERIOD = 5; // Refresh user data every x minutes
export const SESSION_COOKIE_NAME = 'SZOSK_SESSION_OPENED'; // if cookie doesnt exist then user is logged out,
export enum APP_ROUTES {
  // auth
  register = 'rejestracja',
  login = 'zaloguj',
  // sidebar
  dashboard = 'dashboard',
  students = 'kursanci',
  emlpoyees = 'pracownicy',
  vehicles = 'pojazdy',
  drives = 'jazdy',
  addingDrives = 'dodawanieJazd',
  payments = 'platnosci',
  lectures = 'zajecia',
  userProfile = 'profilUzytkownika',
  courses = 'kursy',
  editCourse = 'kursy/edycja',
  addCourse = 'kursy/dodaj'
}

export class RouteConfig {
  route: string;
  name: string;
  roles: Roles[];
}

export const ROUTES_PERMISSIONS = [
  {
    route: APP_ROUTES.dashboard,
    name: 'Dashboard',
    roles: STAFF_PERMISSIONS
  },
  {
    route: APP_ROUTES.courses,
    name: 'Kursy',
    roles: ANY_ROLE_PERMISSIONS
  },
  {
    route: APP_ROUTES.addCourse,
    name: 'Dodaj kurs',
    roles: STAFF_PERMISSIONS
  },
  {
    route: APP_ROUTES.editCourse,
    name: 'Edytuj kurs',
    roles: STAFF_PERMISSIONS
  },
  {
    route: APP_ROUTES.students,
    name: 'Kursanci',
    roles: STAFF_PERMISSIONS
  },
  {
    route: APP_ROUTES.emlpoyees,
    name: 'Pracownicy',
    roles: [Roles.Director, Roles.Employee]
  },
  {
    route: APP_ROUTES.vehicles,
    name: 'Pojazdy',
    roles: STAFF_PERMISSIONS
  },
  {
    route: APP_ROUTES.drives,
    name: 'Jazdy',
    roles: ANY_ROLE_PERMISSIONS
  },
  {
    route: APP_ROUTES.addingDrives,
    name: 'Zapis na jazdy',
    roles: [Roles.Student]
  },

  {
    route: APP_ROUTES.payments,
    name: 'Płatności',
    roles: ANY_ROLE_PERMISSIONS
  },
  {
    route: APP_ROUTES.lectures,
    name: 'Zajęcia',
    roles: ANY_ROLE_PERMISSIONS
  }
];
