import { Routes } from '@angular/router';

import { DashboardComponent } from '../../pages/dashboard/dashboard.component';
import { UserProfileComponent } from '../../pages/user-profile/user-profile.component';
import { StudentsComponent } from 'src/app/pages/students/students.component';
import { EmployeesComponent } from 'src/app/pages/employees/employees.component';
import { VehiclesComponent } from 'src/app/pages/vehicles/vehicles.component';
import { DrivesComponent } from 'src/app/pages/drives/drives.component';
import { PaymentsComponent } from 'src/app/pages/payments/payments.component';
import { LecturesComponent } from 'src/app/pages/lectures/lectures.component';

export const AdminLayoutRoutes: Routes = [
    { path: 'dashboard',      component: DashboardComponent },
    { path: 'user-profile',   component: UserProfileComponent },
    { path: 'kursanci',   component: StudentsComponent },
    { path: 'pracownicy',   component: EmployeesComponent },
    { path: 'pojazdy',   component: VehiclesComponent },
    { path: 'jazdy',   component: DrivesComponent },
    { path: 'platnosci',   component: PaymentsComponent },
    { path: 'zajecia',   component: LecturesComponent },
];
