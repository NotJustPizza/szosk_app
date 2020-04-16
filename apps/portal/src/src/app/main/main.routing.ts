import { Routes } from '@angular/router';
import { DashboardComponent } from './components/dashboard/dashboard.component';
import { UserProfileComponent } from './components/user-profile/user-profile.component';
import { StudentsComponent } from './components/students/students.component';
import { EmployeesComponent } from './components/employees/employees.component';
import { VehiclesComponent } from './components/vehicles/vehicles.component';
import { DrivesComponent } from './components/drives/drives.component';
import { PaymentsComponent } from './components/payments/payments.component';
import { LecturesComponent } from './components/lectures/lectures.component';
import { DriveListComponent } from './components/drives/components/drive-list/drive-list.component';


export const MainRoutes: Routes = [
  { path: 'dashboard',      component: DashboardComponent },
  { path: 'user-profile',   component: UserProfileComponent },
  { path: 'kursanci',   component: StudentsComponent },
  { path: 'pracownicy',   component: EmployeesComponent },
  { path: 'pojazdy',   component: VehiclesComponent },
  { path: 'jazdy',   component: DrivesComponent },
  { path: 'dodawanieJazd',   component: DriveListComponent },
  { path: 'platnosci',   component: PaymentsComponent },
  { path: 'zajecia',   component: LecturesComponent },
  { path: 'drive-list',   component: DriveListComponent },
];
