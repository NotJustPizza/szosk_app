import { Component, OnInit } from '@angular/core';
import {User} from '../../../shared/models/users/user-model';
import {ExtendedTable} from '../../../shared/models/table/extended-table';
import {UsersService} from '../../../shared/services/users/users.service';
import {Router} from '@angular/router';
import {forkJoin} from 'rxjs';
import {TableButton} from '../../../shared/models/table/table-button';
import {Payment} from '../../../shared/models/payments/payment';
import {PaymentType} from '../../../shared/models/payments/payment-type';
import {PaymentsService} from '../../../shared/services/payments/payments.service';
import { APP_ROUTES, STAFF_PERMISSIONS } from '../../routes-config/routes-config';
import {StripePayment} from "../../../shared/models/payments/stripe-payment";

@Component({
  selector: 'app-payments',
  templateUrl: './payments.component.html',
  styleUrls: ['./payments.component.scss']
})
export class PaymentsComponent implements OnInit {
  studentUsers: User[];
  payments: StripePayment[];
  paymentsTable: ExtendedTable;

  STAFF_PERMISSIONS = STAFF_PERMISSIONS;
  APP_ROUTES = APP_ROUTES;

  constructor(private paymentsService: PaymentsService, private usersService: UsersService, private router: Router) {
  }

  ngOnInit() {
    forkJoin([
        this.usersService.getUsersFromActiveOrganisation(),
        this.paymentsService.getStripePaymentsFromActiveOrganisationWithFilters(),
      ]
    ).subscribe(([usersData, paymentsData]) => {
      this.studentUsers = usersData;
      this.payments = paymentsData;
      for (const payment of this.payments) {
        payment.student = this.studentUsers.find(x => x.id === payment.studentId);
      }
      this.initTable();
    });
  }

  initTable() {
    const headers: string[] = [
      'Numer rachunku',
      'Metoda płatności',
      'Kursant',
      'Data płatności',
      'Kwota',
      'Status',
      '',
    ];
    const filters: string[] = [
      'Numer rachunku',
      'Data płatności',
      'Kursant',
      'Data płatności',
      'Kwota',
      'Status'
    ];
    const rows: any[][] = [];
    const elementButtons: TableButton[][] = [];
    let rowIndex = 0;
    for (const payment of this.payments) {
      rows.push([]);
      elementButtons.push([]);
      rows[rowIndex].push(payment.paymentIntent);
      rows[rowIndex].push(payment.paymentMethod === 'card' ? 'Karta' : 'Gotówka');
      rows[rowIndex].push(payment.student.name + ' ' + payment.student.surname);
      rows[rowIndex].push(payment.date.toLocaleString());
      rows[rowIndex].push(payment.amount + ' ' + payment.currency);
      if (payment.paid) {
        rows[rowIndex].push(new TableButton('greenBadge', '', 'Zapłacono', null));
      } else {
        rows[rowIndex].push(new TableButton('redBadge', '', 'Niezapłacono', null));
      }
      rowIndex = rowIndex + 1;
    }
    this.paymentsTable = new ExtendedTable(headers, rows, filters, elementButtons);
  }

  paymentEdit(paymentId, event) {
    this.router.navigate(['/' + APP_ROUTES.editPayment + `/${paymentId}`]);
  }
}
