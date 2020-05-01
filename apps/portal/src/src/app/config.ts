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
}
