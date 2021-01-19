import { Routes } from '@angular/router';
import { DashboardComponent } from './components/dashboard/dashboard.component';
import { UserProfileComponent } from './components/user-profile/user-profile.component';
import { StudentsComponent } from './components/students/students.component';
import { EmployeesComponent } from './components/employees/employees.component';
import { VehiclesComponent } from './components/vehicles/vehicles.component';
import { DrivesComponent } from './components/drives/drives.component';
import { PaymentsComponent } from './components/payments/payments.component';
import { DriveListComponent } from './components/drives/components/drive-list/drive-list.component';
import { APP_ROUTES } from './routes-config/routes-config';
import { StudentsGroupsComponent } from './components/students-groups/students-groups.component';
import { AddEditGroupComponent } from './components/students-groups/components/add-group/add-edit-group.component';
import {ChangePasswordComponent} from './components/user-profile/components/change-password/change-password.component';
import {AddEditStudentComponent} from './components/students/components/add-edit-student/add-edit-student.component';
import { LecturesComponent } from './components/students-groups/components/lectures/lectures.component';
import { AddEditLectureComponent } from './components/students-groups/components/lectures/components/add-edit-lecture/add-edit-lecture.component';
import {EditProfileComponent} from './components/user-profile/components/edit-profile/edit-profile.component';
import {AddEditEmployeeComponent} from './components/employees/components/add-edit-employee/add-edit-employee.component';
import {AddEditDriveComponent} from './components/drives/components/add-edit-drive/add-edit-drive.component';
import { AddEditVehicleComponent } from './components/vehicles/components/add-edit-vehicle/add-edit-vehicle.component';
import {BillingsComponent} from './components/billings/billings.component';
import {MyBillingsComponent} from './components/my-billings/my-billings.component';
import {MyPaymentsComponent} from './components/my-payments/my-payments.component';
import {AddEditBillingComponent} from './components/billings/components/add-edit-billing/add-edit-billing.component';
import {AddEditPaymentComponent} from './components/payments/add-edit-payment/add-edit-payment.component';
import { MessagesComponent } from './components/messages/messages.component';

export const MainRoutes: Routes = [
  { path: `${APP_ROUTES.dashboard}`,    component: DashboardComponent },
  { path: APP_ROUTES.userProfile,  component: UserProfileComponent },
  { path: APP_ROUTES.editProfile,  component: EditProfileComponent },
  { path: APP_ROUTES.changePassword,  component: ChangePasswordComponent },
  { path: APP_ROUTES.students,     component: StudentsComponent },
  { path: `${APP_ROUTES.addStudent}`,   component: AddEditStudentComponent },
  { path: `${APP_ROUTES.editStudent}/:id`,   component: AddEditStudentComponent },
  { path: APP_ROUTES.employees,    component: EmployeesComponent },
  { path: `${APP_ROUTES.addEmployee}`,   component: AddEditEmployeeComponent },
  { path: `${APP_ROUTES.editEmployee}/:id`,   component: AddEditEmployeeComponent },
  { path: APP_ROUTES.vehicles,     component: VehiclesComponent },
  { path: `${APP_ROUTES.messages}`,   component: MessagesComponent },
  { path: APP_ROUTES.addVehicle,     component: AddEditVehicleComponent },
  { path: `${APP_ROUTES.editVehicle}/:id`,     component: AddEditVehicleComponent },
  { path: APP_ROUTES.drives,       component: DrivesComponent },
  { path: `${APP_ROUTES.addDrive}`,   component: AddEditDriveComponent },
  { path: `${APP_ROUTES.editDrive}/:id`,   component: AddEditDriveComponent },
  { path: APP_ROUTES.addingDrives, component: DriveListComponent },
  { path: APP_ROUTES.billings,     component: BillingsComponent },
  { path: APP_ROUTES.addBilling,     component: AddEditBillingComponent },
  { path: `${APP_ROUTES.editBilling}/:id`,     component: AddEditBillingComponent },
  { path: APP_ROUTES.myBillings,     component: MyBillingsComponent },
  { path: APP_ROUTES.payments,     component: PaymentsComponent },
  { path: APP_ROUTES.addPayment,     component: AddEditPaymentComponent },
  { path: `${APP_ROUTES.editPayment}/:id`,     component: AddEditPaymentComponent },
  { path: APP_ROUTES.myPayments,     component: MyPaymentsComponent },
  { path: `${APP_ROUTES.lectures}/:groupId`,     component: LecturesComponent },
  { path: `${APP_ROUTES.addLecture}/:groupId`,   component: AddEditLectureComponent },
  { path: `${APP_ROUTES.editLecture}/:id`,   component: AddEditLectureComponent },
  { path: `${APP_ROUTES.studentsGroups}`,   component: StudentsGroupsComponent },
  { path: `${APP_ROUTES.addStudentsGroup}`,   component: AddEditGroupComponent },
  { path: `${APP_ROUTES.editStudentsGroup}/:id`,   component: AddEditGroupComponent },
];
