import {Component, OnInit} from '@angular/core';
import {ExtendedTable} from '../../../shared/models/table/extended-table';
import {UsersService} from '../../../shared/services/users/users.service';
import {Router} from '@angular/router';
import {BillingsService} from '../../../shared/services/billings/billings.service';
import { APP_ROUTES, STAFF_PERMISSIONS } from '../../routes-config/routes-config';
import {forkJoin} from 'rxjs';
import {TableButton} from '../../../shared/models/table/table-button';
import {Billing} from '../../../shared/models/billings/billing';
import {User} from '../../../shared/models/users/user-model';

@Component({
  selector: 'app-billings',
  templateUrl: './billings.component.html',
  styleUrls: ['./billings.component.scss']
})
export class BillingsComponent implements OnInit {
  studentUsers: User[];
  billings: Billing[];
  billingsTable: ExtendedTable;
  STAFF_PERMISSIONS = STAFF_PERMISSIONS;
  APP_ROUTES = APP_ROUTES;

  constructor(private billingsService: BillingsService, private usersService: UsersService, private router: Router) {}

  ngOnInit() {
    forkJoin([
      this.usersService.getUsersFromActiveOrganisation(),
      this.billingsService.getBillingsFromActiveOrganisation(),
      ]
    ).subscribe(([usersData, billingsData]) => {
      this.studentUsers = usersData;
      this.billings = billingsData;
      for (const billing of this.billings) {
        billing.student = this.studentUsers.find(x => x.id === billing.studentId);
      }
      this.initTable();
    });
  }

  initTable() {
    const headers: string[] = [
      'Nazwa',
      'Kursant',
      'Kwota',
      'Godziny jazd',
      'Termin płatności',
      'Zapłacone',
      'Akcje',
    ];
    const filters: string[] = [
      'Nazwa',
      'Kursant',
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
      rows[rowIndex].push(billing.student.name + ' ' + billing.student.surname);
      rows[rowIndex].push(billing.amount + ' ' + billing.currency);
      rows[rowIndex].push(billing.driveHours);
      rows[rowIndex].push(billing.dueDate.toLocaleString());
      if (billing.paid) {
        rows[rowIndex].push(new TableButton('greenBadge', '', 'Tak', null));
      } else {
        rows[rowIndex].push(new TableButton('redBadge', '', 'Nie', null));
      }
      elementButtons[rowIndex].push(new TableButton('edit', billing.id, '', this.billingEdit.bind(this)));
      rowIndex = rowIndex + 1;
    }
    this.billingsTable = new ExtendedTable(headers, rows, filters, elementButtons);
  }

  billingEdit(billingId, event) {
    this.router.navigate(['/' + APP_ROUTES.editBilling + `/${billingId}`]);
  }
}
