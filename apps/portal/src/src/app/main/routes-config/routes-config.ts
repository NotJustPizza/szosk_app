import {Roles} from 'src/app/auth/models/user';

export enum APP_ROUTES {
  // auth
  register = 'rejestracja',
  login = 'zaloguj',
  employeeCreatesUser = 'rejestracjaPrzezPracownika',
  newPasswordRequest = 'resetHasla',
  newPassword = 'noweHaslo',

  dashboard = 'dashboard',
  students = 'kursanci',
  addStudent = 'kursanci/dodaj',
  editStudent = 'kursanci/edycja',
  employees = 'pracownicy',
  addEmployee = 'pracownicy/dodaj',
  editEmployee = 'pracownicy/edycja',
  vehicles = 'pojazdy',
  addVehicle = 'pojazdy/dodaj',
  editVehicle = 'pojazdy/edytuj',
  messages = 'wiadomosci',
  drives = 'jazdy',
  addDrive = 'jazdy/dodaj',
  editDrive = 'jazdy/edycja',
  addingDrives = 'zapisyNaJazdy',
  payments = 'platnosci',
  addPayment = 'platnosci/dodaj',
  editPayment = 'platnosci/edycja',
  billings = 'rachunki',
  addBilling = 'rachunki/dodaj',
  editBilling = 'rachunki/edycja',
  myPayments = 'mojePlatnosci',
  myBillings = 'mojeRachunki',
  lectures = 'zajecia',
  addLecture = 'zajeciaDodaj',
  editLecture = 'zajeciaEdytuj',
  userProfile = 'profilUzytkownika',
  editProfile = 'edycjaProfilUzytkownika',
  changePassword= 'zmienHaslo',
  studentsGroups = 'grupyKursantow',
  addStudentsGroup = 'grupyKursantow/dodaj',
  editStudentsGroup = 'grupyKursantow/edycja'
}

export class RouteConfig {
  route: string;
  name: string;
  roles: Roles[];
}

export const STUDENT_PERMISSIONS = [Roles.Student];
export const STAFF_PERMISSIONS = [Roles.Director, Roles.Employee, Roles.Instructor];
export const ANY_ROLE_PERMISSIONS = [Roles.Director, Roles.Employee, Roles.Instructor, Roles.Student];

export const ROUTES_PERMISSIONS = [
  {
    route: APP_ROUTES.dashboard,
    name: 'Dashboard',
    roles: ANY_ROLE_PERMISSIONS
  },
  {
    route: APP_ROUTES.editProfile,
    name: 'Edycja profilu użytkownika',
    roles: ANY_ROLE_PERMISSIONS
  },
  {
    route: APP_ROUTES.students,
    name: 'Kursanci',
    roles: STAFF_PERMISSIONS
  },
  {
    route: APP_ROUTES.addStudent,
    name: 'Dodaj kursanta',
    roles: STAFF_PERMISSIONS
  },
  {
    route: APP_ROUTES.editStudent,
    name: 'Edytuj kursanta',
    roles: STAFF_PERMISSIONS
  },
  {
    route: APP_ROUTES.employees,
    name: 'Pracownicy',
    roles: [Roles.Director, Roles.Employee]
  },
  {
    route: APP_ROUTES.addEmployee,
    name: 'Dodaj pracownika',
    roles: STAFF_PERMISSIONS
  },
  {
    route: APP_ROUTES.editEmployee,
    name: 'Edytuj pracownika',
    roles: STAFF_PERMISSIONS
  },
  {
    route: APP_ROUTES.vehicles,
    name: 'Pojazdy',
    roles: STAFF_PERMISSIONS
  },
  {
    route: APP_ROUTES.addVehicle,
    name: 'Dodaj pojazd',
    roles: STAFF_PERMISSIONS
  },
  {
    route: APP_ROUTES.editVehicle,
    name: 'Edytuj pojazd',
    roles: STAFF_PERMISSIONS
  },
  {
    route: APP_ROUTES.drives,
    name: 'Jazdy',
    roles: STAFF_PERMISSIONS
  },
  {
    route: APP_ROUTES.addingDrives,
    name: 'Zapisy na jazdy',
    roles: [Roles.Student]
  },
  {
    route: APP_ROUTES.editDrive,
    name: 'Edytuj jazdę',
    roles: STAFF_PERMISSIONS
  },
  {
    route: APP_ROUTES.payments,
    name: 'Płatności',
    roles: STAFF_PERMISSIONS
  },
  {
    route: APP_ROUTES.addPayment,
    name: 'Dodaj płatność',
    roles: STAFF_PERMISSIONS
  },
  {
    route: APP_ROUTES.editPayment,
    name: 'Edytuj płatność',
    roles: STAFF_PERMISSIONS
  },
  {
    route: APP_ROUTES.billings,
    name: 'Rachunki',
    roles: STAFF_PERMISSIONS
  },
  {
    route: APP_ROUTES.addBilling,
    name: 'Dodaj rachunek',
    roles: STAFF_PERMISSIONS
  },
  {
    route: APP_ROUTES.editBilling,
    name: 'Edytuj rachunek',
    roles: STAFF_PERMISSIONS
  },
  {
    route: APP_ROUTES.myPayments,
    name: 'Moje płatności',
    roles: [Roles.Student]
  },
  {
    route: APP_ROUTES.myBillings,
    name: 'Moje rachunki',
    roles: [Roles.Student]
  },
  {
    route: APP_ROUTES.lectures,
    name: 'Zajęcia',
    roles: ANY_ROLE_PERMISSIONS
  },
  {
    route: APP_ROUTES.addLecture,
    name: 'Dodaj zajęcia',
    roles: STAFF_PERMISSIONS
  },
  {
    route: APP_ROUTES.editLecture,
    name: 'Edytuj zajęcia',
    roles: STAFF_PERMISSIONS
  },
  {
    route: APP_ROUTES.studentsGroups,
    name: 'Kursy',
    roles: ANY_ROLE_PERMISSIONS
  },
  {
    route: APP_ROUTES.addStudentsGroup,
    name: 'Dodaj grupę',
    roles: STAFF_PERMISSIONS
  },
  {
    route: APP_ROUTES.editStudentsGroup,
    name: 'Edytuj grupę',
    roles: STAFF_PERMISSIONS
  },
  {
    route: APP_ROUTES.messages,
    name: 'Wiadomości',
    roles: ANY_ROLE_PERMISSIONS
  },
];
