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
import { CoursesComponent } from './components/courses/courses.component';
import { AddEditCourseComponent } from './components/courses/components/add-edit-course/add-edit-course.component';
import { APP_ROUTES } from './routes-config/routes-config';

export const MainRoutes: Routes = [
  { path: APP_ROUTES.dashboard,    component: DashboardComponent },
  { path: APP_ROUTES.userProfile,  component: UserProfileComponent },
  { path: APP_ROUTES.students,     component: StudentsComponent },
  { path: APP_ROUTES.emlpoyees,    component: EmployeesComponent },
  { path: APP_ROUTES.vehicles,     component: VehiclesComponent },
  { path: APP_ROUTES.drives,       component: DrivesComponent },
  { path: APP_ROUTES.addingDrives, component: DriveListComponent },
  { path: APP_ROUTES.payments,     component: PaymentsComponent },
  { path: APP_ROUTES.lectures,     component: LecturesComponent },
  { path: APP_ROUTES.courses,      component: CoursesComponent },
  { path: `${APP_ROUTES.editCourse}/:id`,   component: AddEditCourseComponent },
  { path: `${APP_ROUTES.addCourse}`,   component: AddEditCourseComponent },
];
