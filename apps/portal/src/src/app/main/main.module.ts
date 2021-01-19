import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { DashboardComponent } from './components/dashboard/dashboard.component';
import { UserProfileComponent } from './components/user-profile/user-profile.component';
import { StudentsComponent } from './components/students/students.component';
import { EmployeesComponent } from './components/employees/employees.component';
import { DrivesComponent } from './components/drives/drives.component';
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
import { PreviewComponent } from './components/students-groups/components/preview/preview.component';
import { DriveRequestPreviewComponent } from './components/drives/components/drive-list/drive-request-preview/drive-request-preview.component';
import { StudentsGroupsComponent } from './components/students-groups/students-groups.component';
import { NgSelectModule } from '@ng-select/ng-select';
import { AddEditGroupComponent } from './components/students-groups/components/add-group/add-edit-group.component';
import { FullCalendarModule } from '@fullcalendar/angular';
import {ChangePasswordComponent} from './components/user-profile/components/change-password/change-password.component';
import {AddEditStudentComponent} from './components/students/components/add-edit-student/add-edit-student.component';
import {AddEditEmployeeComponent} from './components/employees/components/add-edit-employee/add-edit-employee.component';
import {AddEditDriveComponent} from './components/drives/components/add-edit-drive/add-edit-drive.component';
import { LecturesComponent } from './components/students-groups/components/lectures/lectures.component';
import { PresenceComponent } from './components/students-groups/components/lectures/components/presence/presence.component';
import { AddEditLectureComponent } from './components/students-groups/components/lectures/components/add-edit-lecture/add-edit-lecture.component';
import {EditProfileComponent} from './components/user-profile/components/edit-profile/edit-profile.component';
import { AddEditVehicleComponent } from './components/vehicles/components/add-edit-vehicle/add-edit-vehicle.component';
import {BillingsComponent} from './components/billings/billings.component';
import {MyBillingsComponent} from './components/my-billings/my-billings.component';
import {MyPaymentsComponent} from './components/my-payments/my-payments.component';
import {AddEditBillingComponent} from './components/billings/components/add-edit-billing/add-edit-billing.component';
import {AddEditPaymentComponent} from './components/payments/add-edit-payment/add-edit-payment.component';
import {StudentDashboardComponent} from './components/dashboard/components/student-dashboard/student-dashboard.component';
import {InstructorDashboardComponent} from "./components/dashboard/components/instructor-dashboard/instructor-dashboard.component";
import {OwnerEmployeeDashboardComponent} from "./components/dashboard/components/owner-employee-dashboard/owner-employee-dashboard.component";
import { MessagesComponent } from './components/messages/messages.component';
import { CreateNewMessageComponent } from './components/messages/components/create-new-message/create-new-message.component';
import { MessageConversationComponent } from './components/messages/components/message-conversation/message-conversation.component';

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
        NgSelectModule,
        FullCalendarModule
    ],
  declarations: [
    DashboardComponent,
    StudentDashboardComponent,
    InstructorDashboardComponent,
    OwnerEmployeeDashboardComponent,
    UserProfileComponent,
    EditProfileComponent,
    ChangePasswordComponent,
    StudentsComponent,
    AddEditStudentComponent,
    EmployeesComponent,
    AddEditEmployeeComponent,
    DrivesComponent,
    AddEditDriveComponent,
    LecturesComponent,
    AddEditBillingComponent,
    BillingsComponent,
    MyBillingsComponent,
    AddEditPaymentComponent,
    PaymentsComponent,
    MyPaymentsComponent,
    VehiclesComponent,
    MessagesComponent,
    AddEditVehicleComponent,
    DriveListComponent,
    DriveRequestPreviewComponent,
    PreviewComponent,
    StudentsGroupsComponent,
    AddEditGroupComponent,
    PresenceComponent,
    AddEditLectureComponent,
    CreateNewMessageComponent,
    MessageConversationComponent
  ],
})
export class MainModule { }
