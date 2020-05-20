import { Roles } from 'src/app/auth/models/user';

export enum APP_ROUTES {
  // auth
  register = 'rejestracja',
  studentRegister = 'rejestracjaKursanta',
  employeeRegister = 'rejestracjaPracownika',
  ownerRegister = 'rejestracjaWlasciciela',
  login = 'zaloguj',
  employeeCreatesUser = 'rejestracjaPrzezPracownika',
  newPassword = 'noweHaslo',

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
  addCourse = 'kursy/dodaj',
  studentsGroups = 'grupyKursantow',
  addStudentsGroup = 'dodawanieGrupyKursantow'
}

export class RouteConfig {
  route: string;
  name: string;
  roles: Roles[];
}

export const STAFF_PERMISSIONS = [Roles.Director, Roles.Employee, Roles.Instructor];
export const ANY_ROLE_PERMISSIONS = [Roles.Director, Roles.Employee, Roles.Instructor, Roles.Student];

export const ROUTES_PERMISSIONS = [
  {
    route: APP_ROUTES.dashboard,
    name: 'Dashboard',
    roles: ANY_ROLE_PERMISSIONS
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
  },
  {
    route: APP_ROUTES.studentsGroups,
    name: 'Grupy kursantów',
    roles: ANY_ROLE_PERMISSIONS
  },
  {
    route: APP_ROUTES.addStudentsGroup,
    name: 'Dodaj grupę',
    roles: STAFF_PERMISSIONS
  },
];
