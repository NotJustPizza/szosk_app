import {Component, OnInit} from '@angular/core';
import {ExtendedTable} from '../../../shared/models/table/extended-table';
import {Router} from '@angular/router';
import {forkJoin} from 'rxjs';
import {TableButton} from '../../../shared/models/table/table-button';
import {Payment} from '../../../shared/models/payments/payment';
import {PaymentType} from '../../../shared/models/payments/payment-type';
import {PaymentsService} from '../../../shared/services/payments/payments.service';
import {StripePaymentComponent} from '../../../shared/components/stripe-payment/stripe-payment.component';
import {NgbModal} from '@ng-bootstrap/ng-bootstrap';

@Component({
  selector: 'app-my-payments',
  templateUrl: './my-payments.component.html',
  styleUrls: ['./my-payments.component.scss']
})
export class MyPaymentsComponent implements OnInit {
  payments: Payment[];
  paymentTypes: PaymentType[];
  paymentsTable: ExtendedTable;


  constructor(private paymentsService: PaymentsService, private router: Router,
    private modalService: NgbModal) {}

  ngOnInit() {
    forkJoin([
      this.paymentsService.getPaymentTypes(),
      this.paymentsService.getActiveUserPaymentsFromActiveOrganisation(),
      ]
    ).subscribe(([paymentTypesData, paymentsData]) => {
      this.paymentTypes = paymentTypesData;
      this.payments = paymentsData;
      for (const payment of this.payments) {
        payment.type = this.paymentTypes.find(x => x.id === payment.typeId);
      }
      this.initTable();
    });
  }

  payStripe() {

    const modalRef = this.modalService.open(StripePaymentComponent, {
    });
  }

  initTable() {
    const headers: string[] = [
      'Typ płatności',
      'Data',
      'Kwota',
      ''
    ];
    const filters: string[] = [
      'Typ płatności',
      'Data',
      'Kwota',
    ];
    const rows: any[][] = [];
    const elementButtons: TableButton[][] = [];
    let rowIndex = 0;
    for (const payment of this.payments) {
      rows.push([]);
      elementButtons.push([]);
      rows[rowIndex].push(payment.type.name);
      rows[rowIndex].push(payment.date.toLocaleString());
      rows[rowIndex].push(payment.value + ' PLN');
      rowIndex = rowIndex + 1;
    }
    this.paymentsTable = new ExtendedTable(headers, rows, filters, elementButtons);
  }
}
