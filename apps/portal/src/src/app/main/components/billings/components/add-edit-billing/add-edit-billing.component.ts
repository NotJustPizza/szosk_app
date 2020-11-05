import {Component, OnInit} from '@angular/core';
import { APP_ROUTES, STAFF_PERMISSIONS } from 'src/app/main/routes-config/routes-config';
import {FormBuilder, Validators} from '@angular/forms';
import { AlertService } from 'src/app/shared/services/alert.service';
import { Router, ActivatedRoute } from '@angular/router';
import { BaseAddPage } from 'src/app/shared/components/add-page/base-add-page';
import {User} from '../../../../../shared/models/users/user-model';
import {autoCloseOptions} from '../../../../../shared/models/alert/alert-options';
import {HttpErrorResponse} from '@angular/common/http';
import {ApiResponseHandlingService} from '../../../../../shared/services/api-response-handling.service';
import {UsersService} from '../../../../../shared/services/users/users.service';
import {Billing} from '../../../../../shared/models/billings/billing';
import {BillingsService} from '../../../../../shared/services/billings/billings.service';
import {forkJoin} from 'rxjs';
import {CalendarService} from '../../../../../shared/services/calendar-service';

@Component({
  selector: 'app-add-edit-billing',
  templateUrl: 'add-edit-billing.component.html',
  styleUrls: ['add-edit-billing.component.scss']
})

export class AddEditBillingComponent extends BaseAddPage implements OnInit {
  private editedBilling: Billing;
  private studentUsers: User[];
  private studentUsersSelect;

  public invalidCredentials = false;
  STAFF_PERMISSIONS = STAFF_PERMISSIONS;
  APP_ROUTES = APP_ROUTES;
  public responseErrorMessage = '';

  constructor(
    private formBuilder: FormBuilder,
    private alertService: AlertService,
    private usersService: UsersService,
    private billingsService: BillingsService,
    private calendarService: CalendarService,
    private apiResponseHandlingService: ApiResponseHandlingService,
    private router: Router,
    private route: ActivatedRoute
  ) {
    super();
  }

  ngOnInit() {
    forkJoin([
        this.usersService.getUsersFromActiveOrganisationWithFilters('has_student_profile=true')
        ])
      .subscribe(([studentUsersData]) => {
        this.studentUsers = studentUsersData;
        this.studentUsersSelect = studentUsersData.map((i: any) => { i.fullName = i.name + ' ' + i.surname; return i; });
        const billingId = this.route.snapshot.paramMap.get('id');
        if (!billingId) {
          this.editedBilling = null;
        } else {
          forkJoin([
            this.billingsService.getBillingById(billingId)
            ]
          ).subscribe(([billingData]) => {
            this.editedBilling = billingData;
            this.populateControls();
          });
        }
      });
    this.initForm();
  }

  get formControls() {
    return this.addForm.controls;
  }

  private isEditPage() {
    return this.editedBilling;
  }

  protected initForm() {
    this.addForm = this.formBuilder.group({
      name: ['', [Validators.minLength(2)]],
      student: ['', Validators.required],
      amount: ['', [Validators.min(2), Validators.max(100000), Validators.required]],
      driveHours: ['', [Validators.min(1), Validators.required]],
      dueDate: ['', Validators.required],
      paid: ['', Validators.required],
    });
  }

  private populateControls() {
    this.formControls['name'].setValue(this.editedBilling.comment);
    this.formControls['student'].setValue(this.editedBilling.studentId);
    this.formControls['student'].disable();
    this.formControls['amount'].setValue(this.editedBilling.amount);
    this.formControls['driveHours'].setValue(this.editedBilling.driveHours);
    this.formControls['dueDate'].setValue(this.calendarService.localDateToISOString(this.editedBilling.dueDate));
    this.formControls['paid'].setValue(this.editedBilling.paid);
  }

  private updateEditedInstance() {
    this.editedBilling = new Billing(
      this.editedBilling.id,
      this.formControls['name'].value,
      this.editedBilling.organisationId,
      this.editedBilling.studentId,
      this.formControls['amount'].value,
      this.editedBilling.currency,
      this.formControls['driveHours'].value,
      this.calendarService.ISOtoLocalDate(this.formControls['dueDate'].value),
      this.editedBilling.intentId,
      this.formControls['paid'].value,
    );
  }

  showErrorMessage(fields) {
    this.responseErrorMessage = this.apiResponseHandlingService.getErrorMessage(fields);
  }

  private onError(error: HttpErrorResponse) {
    this.loading = false;
    this.invalidCredentials = true;
    this.showErrorMessage(error.error);
  }

  private onCreateSuccess() {
    this.router.navigate(['/' + APP_ROUTES.billings]);
    this.alertService.success(`Stworzono rachunek`, autoCloseOptions);
  }

  private onUpdateSuccess() {
    this.router.navigate(['/' + APP_ROUTES.billings]);
    this.alertService.success(`Edytowano rachunek`, autoCloseOptions);
  }

  private createCompleteBilling() {
    const billing = new Billing(
      null,
      this.formControls['name'].value,
      null,
      this.formControls['student'].value,
      this.formControls['amount'].value,
      'PLN',
      this.formControls['driveHours'].value,
      this.calendarService.ISOtoLocalDate(this.formControls['dueDate'].value),
      null,
      this.formControls['paid'].value,
    );
      this.billingsService.createBillingForActiveOrganisation(billing).subscribe(billingCreateResponse => {
        this.onCreateSuccess();
      }, (error: HttpErrorResponse) => {
        this.onError(error);
      });
  }

  private updateCompleteBilling() {
    this.updateEditedInstance();
      this.billingsService.updateBilling(this.editedBilling).subscribe(billingUpdateResponse => {
        this.onUpdateSuccess();
      }, (error: HttpErrorResponse) => {
        this.onError(error);
      });
  }

  public onSubmit() {
    this.submit = true;
    this.addForm.markAllAsTouched();

    if (this.addForm.invalid) {
      return;
    }

    this.loading = true;
    this.invalidCredentials = false;

    if (this.isEditPage()) {
      this.updateCompleteBilling();
    } else {
      this.createCompleteBilling();
    }
  }
}
