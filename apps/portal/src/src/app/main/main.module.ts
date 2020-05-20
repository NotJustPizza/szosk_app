import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { DashboardComponent } from './components/dashboard/dashboard.component';
import { UserProfileComponent } from './components/user-profile/user-profile.component';
import { StudentsComponent } from './components/students/students.component';
import { EmployeesComponent } from './components/employees/employees.component';
import { DrivesComponent } from './components/drives/drives.component';
import { LecturesComponent } from './components/lectures/lectures.component';
import { PaymentsComponent } from './components/payments/payments.component';
import { VehiclesComponent } from './components/vehicles/vehicles.component';
import { MainRoutes } from './main.routing';
import { RouterModule } from '@angular/router';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';
import { HttpClientModule } from '@angular/common/http';
import { NgbModule } from '@ng-bootstrap/ng-bootstrap';
import { ClipboardModule } from 'ngx-clipboard';
import { SharedModule } from '../shared/shared.module';
import { DriveListComponent } from './components/drives/components/drive-list/drive-list.component';
import { CoursesComponent } from './components/courses/courses.component';
import { CoursesService } from './components/courses/services/courses.service';
import { PreviewComponent } from './components/courses/components/preview/preview.component';
import { AddEditCourseComponent } from './components/courses/components/add-edit-course/add-edit-course.component';
import { StudentsGroupsComponent } from './components/students-groups/students-groups.component';
import { AddGroupComponent } from './components/students-groups/components/add-group/add-group.component';
import { NgSelectModule } from '@ng-select/ng-select';

@NgModule({
  imports: [
    CommonModule,
    RouterModule.forChild(MainRoutes),
    FormsModule,
    ReactiveFormsModule,
    HttpClientModule,
    NgbModule,
    ClipboardModule,
    SharedModule,
    NgSelectModule
  ],
  declarations: [
    DashboardComponent,
    UserProfileComponent,
    StudentsComponent,
    EmployeesComponent,
    DrivesComponent,
    LecturesComponent,
    PaymentsComponent,
    VehiclesComponent,
    DriveListComponent,
    CoursesComponent,
    PreviewComponent,
    AddEditCourseComponent,
    StudentsGroupsComponent,
    AddGroupComponent
  ],
  providers: [
    CoursesService
  ]
})
export class MainModule { }
