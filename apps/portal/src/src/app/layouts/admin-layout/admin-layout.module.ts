import { NgModule } from '@angular/core';
import { HttpClientModule } from '@angular/common/http';import { RouterModule } from '@angular/router';
import { CommonModule } from '@angular/common';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';

import { ClipboardModule } from 'ngx-clipboard';

import { AdminLayoutRoutes } from './admin-layout.routing';
import { DashboardComponent } from '../../pages/dashboard/dashboard.component';
import { UserProfileComponent } from '../../pages/user-profile/user-profile.component';
import { NgbModule } from '@ng-bootstrap/ng-bootstrap';
import { ComponentsModule } from 'src/app/components/components.module';
import { StudentsComponent } from 'src/app/pages/students/students.component';
import { EmployeesComponent } from 'src/app/pages/employees/employees.component';
import { DrivesComponent } from 'src/app/pages/drives/drives.component';
import { LecturesComponent } from 'src/app/pages/lectures/lectures.component';
import { PaymentsComponent } from 'src/app/pages/payments/payments.component';
import { VehiclesComponent } from 'src/app/pages/vehicles/vehicles.component';

@NgModule({
  imports: [
    CommonModule,
    RouterModule.forChild(AdminLayoutRoutes),
    FormsModule,
    HttpClientModule,
    NgbModule,
    ClipboardModule,
    ComponentsModule
  ],
  declarations: [
    DashboardComponent,
    UserProfileComponent,
    StudentsComponent,
    EmployeesComponent,
    DrivesComponent,
    LecturesComponent,
    PaymentsComponent,
    VehiclesComponent
  ]
})

export class AdminLayoutModule {}
