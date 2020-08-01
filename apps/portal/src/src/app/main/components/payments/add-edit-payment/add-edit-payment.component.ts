import {Component, OnInit} from '@angular/core';
import { APP_ROUTES, STAFF_PERMISSIONS } from 'src/app/main/routes-config/routes-config';
import {FormBuilder, Validators} from '@angular/forms';
import { AlertService } from 'src/app/shared/services/alert.service';
import { Router, ActivatedRoute } from '@angular/router';
import { BaseAddPage } from 'src/app/shared/components/add-page/base-add-page';
import {HttpErrorResponse} from '@angular/common/http';
import {forkJoin} from 'rxjs';
import {Payment} from '../../../../shared/models/payments/payment';
import {User} from '../../../../shared/models/users/user-model';
import {UsersService} from '../../../../shared/services/users/users.service';
import {PaymentsService} from '../../../../shared/services/payments/payments.service';
import {PaymentType} from '../../../../shared/models/payments/payment-type';
import {autoCloseOptions} from '../../../../shared/models/alert/alert-options';
import {CalendarService} from '../../../../shared/services/calendar-service';
import {ApiResponseHandlingService} from '../../../../shared/services/api-response-handling.service';

@Component({
  selector: 'app-add-edit-payment',
  templateUrl: 'add-edit-payment.component.html',
  styleUrls: ['add-edit-payment.component.scss']
})

export class AddEditPaymentComponent extends BaseAddPage implements OnInit {
  private editedPayment: Payment;
  private paymentTypes: PaymentType[];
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
    private paymentsService: PaymentsService,
    private calendarService: CalendarService,
    private apiResponseHandlingService: ApiResponseHandlingService,
    private router: Router,
    private route: ActivatedRoute
  ) {
    super();
  }

  ngOnInit() {
    forkJoin([
        this.usersService.getUsersFromActiveOrganisationWithFilters('has_student_profile=true'),
        this.paymentsService.getPaymentTypes()
        ])
      .subscribe(([studentUsersData, paymentTypesData]) => {
        this.studentUsers = studentUsersData;
        this.paymentTypes = paymentTypesData;
        this.studentUsersSelect = studentUsersData.map((i: any) => { i.fullName = i.name + ' ' + i.surname; return i; });
        const paymentId = this.route.snapshot.paramMap.get('id');
        if (!paymentId) {
          this.editedPayment = null;
        } else {
          forkJoin([
            this.paymentsService.getPaymentById(paymentId)
            ]
          ).subscribe(([paymentData]) => {
            this.editedPayment = paymentData;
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
    return this.editedPayment;
  }

  protected initForm() {
    this.addForm = this.formBuilder.group({
      type: ['', Validators.required],
      student: ['', Validators.required],
      date: [this.calendarService.localDateToISOString(new Date()), Validators.required],
      value: ['', [Validators.min(0), Validators.max(32767), Validators.required]],
    });
  }

  private populateControls() {
    this.formControls['type'].setValue(this.editedPayment.typeId);
    this.formControls['student'].setValue(this.editedPayment.studentId);
    this.formControls['student'].disable();
    this.formControls['date'].setValue(this.calendarService.localDateToISOString(this.editedPayment.date));
    console.log(this.editedPayment.date);
    console.log(this.calendarService.localDateToISOString(this.editedPayment.date));
    this.formControls['value'].setValue(this.editedPayment.value);
  }

  private updateEditedInstance() {
    this.editedPayment = new Payment(
      this.editedPayment.id,
      this.formControls['type'].value,
      this.editedPayment.organisationId,
      this.editedPayment.studentId,
      this.calendarService.ISOtoLocalDate(this.formControls['date'].value),
      this.formControls['value'].value,
    );
    console.log(this.formControls['date'].value);
    console.log(this.calendarService.ISOtoLocalDate(this.formControls['date'].value));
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
    this.router.navigate(['/' + APP_ROUTES.payments]);
    this.alertService.success(`Stworzono płatność`, autoCloseOptions);
  }

  private onUpdateSuccess() {
    this.router.navigate(['/' + APP_ROUTES.payments]);
    this.alertService.success(`Edytowano płatność`, autoCloseOptions);
  }

  private createCompletePayment() {
    const payment = new Payment(
      null,
      this.formControls['type'].value,
      null,
      this.formControls['student'].value,
      this.calendarService.ISOtoLocalDate(this.formControls['date'].value),
      this.formControls['value'].value
    );
      this.paymentsService.createPaymentForActiveOrganisation(payment).subscribe(paymentCreateResponse => {
        this.onCreateSuccess();
      }, (error: HttpErrorResponse) => {
        this.onError(error);
      });
  }

  private updateCompletePayment() {
    this.updateEditedInstance();
      this.paymentsService.updatePayment(this.editedPayment).subscribe(paymentUpdateResponse => {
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
      this.updateCompletePayment();
    } else {
      this.createCompletePayment();
    }
  }
}
