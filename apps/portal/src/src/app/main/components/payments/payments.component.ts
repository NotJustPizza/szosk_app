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

@Component({
  selector: 'app-payments',
  templateUrl: './payments.component.html',
  styleUrls: ['./payments.component.scss']
})
export class PaymentsComponent implements OnInit {
  studentUsers: User[];
  payments: Payment[];
  paymentTypes: PaymentType[];
  paymentsTable: ExtendedTable;

  STAFF_PERMISSIONS = STAFF_PERMISSIONS;
  APP_ROUTES = APP_ROUTES;

  constructor(private paymentsService: PaymentsService, private usersService: UsersService, private router: Router) {
  }

  ngOnInit() {
    forkJoin([
        this.usersService.getUsersFromActiveOrganisation(),
        this.paymentsService.getPaymentTypes(),
        this.paymentsService.getPaymentsFromActiveOrganisation(),
      ]
    ).subscribe(([usersData, paymentTypesData, paymentsData]) => {
      this.studentUsers = usersData;
      this.paymentTypes = paymentTypesData;
      this.payments = paymentsData;
      for (const payment of this.payments) {
        payment.type = this.paymentTypes.find(x => x.id === payment.typeId);
        payment.student = this.studentUsers.find(x => x.id === payment.studentId);
      }
      this.initTable();
    });
  }

  initTable() {
    const headers: string[] = [
      'Typ płatności',
      'Kursant',
      'Data',
      'Kwota',
      'Akcje',
    ];
    const filters: string[] = [
      'Typ płatności',
      'Kursant',
      'Data',
      'Kwota'
    ];
    const rows: any[][] = [];
    const elementButtons: TableButton[][] = [];
    let rowIndex = 0;
    for (const payment of this.payments) {
      rows.push([]);
      elementButtons.push([]);
      rows[rowIndex].push(payment.type.name);
      rows[rowIndex].push(payment.student.name + ' ' + payment.student.surname);
      rows[rowIndex].push(payment.date.toLocaleString());
      rows[rowIndex].push(payment.value + ' PLN');
      elementButtons[rowIndex].push(new TableButton('edit', payment.id, '', this.paymentEdit.bind(this)));
      rowIndex = rowIndex + 1;
    }
    this.paymentsTable = new ExtendedTable(headers, rows, filters, elementButtons);
  }

  paymentEdit(paymentId, event) {
    this.router.navigate(['/' + APP_ROUTES.editPayment + `/${paymentId}`]);
  }
}
