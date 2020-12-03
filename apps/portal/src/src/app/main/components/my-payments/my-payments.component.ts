import {Component, OnInit} from '@angular/core';
import {ExtendedTable} from '../../../shared/models/table/extended-table';
import {Router} from '@angular/router';
import {forkJoin} from 'rxjs';
import {TableButton} from '../../../shared/models/table/table-button';
import {PaymentsService} from '../../../shared/services/payments/payments.service';
import {StripePayment} from '../../../shared/models/payments/stripe-payment';

@Component({
  selector: 'app-my-payments',
  templateUrl: './my-payments.component.html',
  styleUrls: ['./my-payments.component.scss']
})
export class MyPaymentsComponent implements OnInit {
  payments: StripePayment[];
  paymentsTable: ExtendedTable;


  constructor(private paymentsService: PaymentsService, private router: Router) {}

  ngOnInit() {
    forkJoin([
      this.paymentsService.getActiveUserStripePaymentsFromActiveOrganisation(),
      ]
    ).subscribe(([paymentsData]) => {
      this.payments = paymentsData;
      this.initTable();
    });
  }

  initTable() {
    const headers: string[] = [
      'Numer rachunku',
      'Metoda płatności',
      'Data płatności',
      'Kwota',
      'Status',
      ''
    ];
    const filters: string[] = [
      'Numer rachunku',
      'Data płatności',
      'Kwota',
    ];
    const rows: any[][] = [];
    const elementButtons: TableButton[][] = [];
    let rowIndex = 0;
    for (const payment of this.payments) {
      rows.push([]);
      elementButtons.push([]);
      rows[rowIndex].push(payment.paymentIntent);
      rows[rowIndex].push(payment.paymentMethod === 'card' ? 'Karta' : 'Gotówka');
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
}
