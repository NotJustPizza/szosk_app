import { Component, OnInit, Input } from '@angular/core';
import { NgbActiveModal } from '@ng-bootstrap/ng-bootstrap';
import { AlertService } from 'src/app/shared/services/alert.service';
import { autoCloseOptions } from 'src/app/shared/models/alert/alert-options';
import { Group, PAYMENT_TYPES, CONDUCTING_WAYS } from '../../models/group';
import {OrganisationsService} from "../../../../../shared/services/organisations/organisations.service";

@Component({
  selector: 'app-preview',
  templateUrl: './preview.component.html',
  styleUrls: ['./preview.component.scss'],
})
export class PreviewComponent implements OnInit {
  @Input() group: Group;
  public choosenPaymentType: string;
  amountToPay;

  constructor(public activeModal: NgbActiveModal,
              private alertService: AlertService,
              private organisationsService: OrganisationsService) {}

  ngOnInit() {
    this.choosenPaymentType = this.group.paymentTypes[0];
    this.organisationsService.getActiveOrganisationDetails().subscribe(details => {
      this.amountToPay = details.defaultBilling;
    })
  }

  public buy() {
    this.group.isAlreadyBought = true;
    this.alertService.success('Kupiono', autoCloseOptions);
    this.activeModal.close();
  }
}
