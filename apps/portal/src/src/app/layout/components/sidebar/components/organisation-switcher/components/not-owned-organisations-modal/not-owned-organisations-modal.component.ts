import { Component, OnInit, Input } from '@angular/core';
import { TableButton } from 'src/app/shared/models/table/table-button';
import { Organisation } from 'src/app/auth/models/organisation';
import { ExtendedTable } from 'src/app/shared/models/table/extended-table';
import { NgbActiveModal } from '@ng-bootstrap/ng-bootstrap';
import { AlertService } from 'src/app/shared/services/alert.service';
import { autoCloseOptions } from 'src/app/shared/models/alert/alert-options';
import { OrganisationService } from 'src/app/auth/services/organisation.service';

@Component({
  selector: 'app-not-owned-organisations-modal',
  templateUrl: './not-owned-organisations-modal.component.html',
  styleUrls: ['./not-owned-organisations-modal.component.scss']
})
export class NotOwnedOrganisationsModalComponent implements OnInit {
  @Input() organisations: Organisation[];
  @Input() userId: string;


  data: ExtendedTable;
  constructor(public activeModal: NgbActiveModal, private alertService: AlertService, private organisationService: OrganisationService) { }

  ngOnInit() {
    this.initTable();
  }

  initTable() {
    const headers: string[] = [
      'Nazwa ośrodka',
      'Akcje',
    ];
    const filters: string[] = [
      'Nazwa ośrodka',
    ];
    const rows: string[][] = [];
    const elementButtons: TableButton[][] = [];
    let rowIndex = 0;
    for (const organisation of this.organisations) {
      rows.push([]);
      elementButtons.push([]);
      rows[rowIndex].push(organisation.name);
      elementButtons[rowIndex].push(new TableButton('button', organisation.uuid, 'Zapisz się', this.assignOrganisation.bind(this)));
      rowIndex = rowIndex + 1;
    }

    this.data = new ExtendedTable(headers, rows, filters, elementButtons);
  }

  public assignOrganisation(organisationId, event) {
    event.currentTarget.disabled = true;
    this.alertService.success("Wysłano prośbę o dołączenie do ośrodka", autoCloseOptions);
    this.organisationService.addOrganisationToUser(this.userId, organisationId).subscribe();
  }
}
