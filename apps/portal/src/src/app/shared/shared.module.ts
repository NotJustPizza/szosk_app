import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';
import { NgbModule } from '@ng-bootstrap/ng-bootstrap';
import {FormsModule, ReactiveFormsModule} from '@angular/forms';
import { FooterComponent } from '../layout/components/footer/footer.component';
import { NavbarComponent } from '../layout/components/navbar/navbar.component';
import { SidebarComponent } from '../layout/components/sidebar/sidebar.component';
import { TableTitleComponent } from './components/table/table-title/table-title.component';
import { TableFiltersComponent } from './components/table/table-filters/table-filters.component';
import { TableComponent } from './components/table/table/table.component';
import { ValidationComponent } from './components/validation/validation.component';
import { AlertComponent } from './components/alert/alert.component';
import { FiltersComponent } from './components/filters/filters.component';
import { RecaptchaModule, RecaptchaFormsModule } from 'ng-recaptcha';
import { PageHeaderComponent } from './components/page-header/page-header.component';
import { AddPageComponent } from './components/add-page/add-page.component';
import { ExtendedTableComponent } from './components/table/extended-table/extended-table.component';
import { NavigationComponent } from '../layout/components/sidebar/components/navigation/navigation.component';
import { OrganisationSwitcherComponent } from '../layout/components/sidebar/components/organisation-switcher/organisation-switcher.component';
import { NotOwnedOrganisationsModalComponent } from '../layout/components/sidebar/components/organisation-switcher/components/not-owned-organisations-modal/not-owned-organisations-modal.component';
import { RoleSwitcherComponent } from '../layout/components/sidebar/components/role-switcher/role-switcher.component';
import {EmployeeRegisterComponent} from './components/register/components/employee-register/employee-register.component';
import {OwnerRegisterComponent} from './components/register/components/owner-register/owner-register.component';
import {StudentRegisterComponent} from './components/register/components/student-register/student-register.component';
import {UserLocationComponent} from './components/register/components/user-location/user-location.component';
import {UserRegisterComponent} from './components/register/components/user-register/user-register.component';
import {NgSelectModule} from '@ng-select/ng-select';
import {WorkingHoursComponent} from './components/register/components/working-hours/working-hours.component';
import { StripePaymentComponent } from './components/stripe-payment/stripe-payment.component';
import {StripeModule} from "stripe-angular";

@NgModule({
    imports: [
        CommonModule,
        RouterModule,
        NgbModule,
        FormsModule,
        ReactiveFormsModule,
        RecaptchaFormsModule,
        NgSelectModule,
        RecaptchaModule.forRoot(),
        StripeModule
    ],
  declarations: [
    FooterComponent,
    NavbarComponent,
    SidebarComponent,
    NavigationComponent,
    TableTitleComponent,
    TableFiltersComponent,
    TableComponent,
    ExtendedTableComponent,
    ValidationComponent,
    ValidationComponent,
    AlertComponent,
    FiltersComponent,
    PageHeaderComponent,
    AddPageComponent,
    OrganisationSwitcherComponent,
    NotOwnedOrganisationsModalComponent,
    RoleSwitcherComponent,
    EmployeeRegisterComponent,
    OwnerRegisterComponent,
    StudentRegisterComponent,
    UserLocationComponent,
    UserRegisterComponent,
    WorkingHoursComponent,
    StripePaymentComponent
  ],
  exports: [
    FooterComponent,
    NavbarComponent,
    SidebarComponent,
    TableTitleComponent,
    TableFiltersComponent,
    TableComponent,
    ExtendedTableComponent,
    ValidationComponent,
    AlertComponent,
    FiltersComponent,
    RecaptchaFormsModule,
    RecaptchaModule,
    PageHeaderComponent,
    AddPageComponent,
    NotOwnedOrganisationsModalComponent,
    EmployeeRegisterComponent,
    OwnerRegisterComponent,
    StudentRegisterComponent,
    UserLocationComponent,
    UserRegisterComponent,
    WorkingHoursComponent,
    StripePaymentComponent
  ]
})
export class SharedModule { }
