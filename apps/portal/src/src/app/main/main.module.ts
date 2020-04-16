import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { MainComponent } from './main.component';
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
import { FormsModule } from '@angular/forms';
import { HttpClientModule } from '@angular/common/http';
import { NgbModule } from '@ng-bootstrap/ng-bootstrap';
import { ClipboardModule } from 'ngx-clipboard';
import { SharedModule } from '../shared/shared.module';
import { DriveListComponent } from './components/drives/components/drive-list/drive-list.component';

@NgModule({
  imports: [
    CommonModule,
    RouterModule.forChild(MainRoutes),
    FormsModule,
    HttpClientModule,
    NgbModule,
    ClipboardModule,
    SharedModule
  ],
  declarations: [
    MainComponent,
    DashboardComponent,
    UserProfileComponent,
    StudentsComponent,
    EmployeesComponent,
    DrivesComponent,
    LecturesComponent,
    PaymentsComponent,
    VehiclesComponent,
    DriveListComponent,
  ]
})
export class MainModule { }
