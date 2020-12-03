import {Component, OnInit} from '@angular/core';
import {ExtendedTable} from '../../../shared/models/table/extended-table';
import {Router} from '@angular/router';
import {BillingsService} from '../../../shared/services/billings/billings.service';
import {forkJoin} from 'rxjs';
import {TableButton} from '../../../shared/models/table/table-button';
import {Billing} from '../../../shared/models/billings/billing';
import {StripePaymentComponent} from '../../../shared/components/stripe-payment/stripe-payment.component';
import {NgbModal} from '@ng-bootstrap/ng-bootstrap';
import {autoCloseOptions} from '../../../shared/models/alert/alert-options';
import {AlertService} from '../../../shared/services/alert.service';

@Component({
  selector: 'app-my-billings',
  templateUrl: './my-billings.component.html',
  styleUrls: ['./my-billings.component.scss']
})
export class MyBillingsComponent implements OnInit {
  billings: Billing[];
  billingsTable: ExtendedTable;

  constructor(private billingsService: BillingsService, private router: Router, private modalService: NgbModal,
    private alertService: AlertService) {}

  ngOnInit() {
    forkJoin([
        this.billingsService.getActiveUserBillingsFromActiveOrganisation(),
      ]
    ).subscribe(([billingsData]) => {
      this.billings = billingsData;
      this.initTable();
    });
  }

  initTable() {
    const headers: string[] = [
      'Nazwa',
      'Numer rachunku',
      'Kwota',
      'Godziny jazd',
      'Termin płatności',
      'Zapłacone',
      ''
    ];
    const filters: string[] = [
      'Nazwa',
      'Numer rachunku',
      'Kwota',
      'Godziny jazd',
      'Termin płatności',
      'Zapłacone',
    ];
    const rows: any[][] = [];
    const elementButtons: TableButton[][] = [];
    let rowIndex = 0;
    for (const billing of this.billings) {
      rows.push([]);
      elementButtons.push([]);
      rows[rowIndex].push(billing.comment);
      rows[rowIndex].push(billing.intentId);
      rows[rowIndex].push(billing.amount + ' ' + billing.currency);
      rows[rowIndex].push(billing.driveHours);
      rows[rowIndex].push(billing.dueDate.toLocaleString());
      if (billing.paid) {
        rows[rowIndex].push(new TableButton('greenBadge', '', 'Tak', null));
      } else {
        rows[rowIndex].push(new TableButton('redBadge', '', 'Nie', null));
        elementButtons[rowIndex].push(new TableButton('button', billing, 'Zapłać', this.payStripe.bind(this)));
      }
      rowIndex = rowIndex + 1;
    }
    this.billingsTable = new ExtendedTable(headers, rows, filters, elementButtons);
  }

  onStripePaymentResult(billing: Billing, stripePaymentSuccess: boolean) {
    if (stripePaymentSuccess) {
      this.billings[this.billings.indexOf(billing)].paid = true;
      this.alertService.success('Płatność zakończona pomyślnie.', autoCloseOptions);
      this.initTable();
    } else {
      this.alertService.warn('Płatność nie powiodła się.', autoCloseOptions);
    }
  }

  payStripe(billing: Billing) {
    const modalRef = this.modalService.open(StripePaymentComponent);
    modalRef.componentInstance.billing = billing;
    modalRef.componentInstance.result.subscribe((stripePaymentSuccess: boolean) => {
      this.onStripePaymentResult(billing, stripePaymentSuccess);
    });
  }
}
