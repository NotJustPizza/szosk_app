import { Component, OnInit } from '@angular/core';
import {OrganisationsService} from '../../../../../shared/services/organisations/organisations.service';

@Component({
  selector: 'app-owner-employee-dashboard',
  templateUrl: './owner-employee-dashboard.component.html',
  styleUrls: ['./owner-employee-dashboard.component.scss']
})
export class OwnerEmployeeDashboardComponent implements OnInit {

  private usersCount = 0;
  constructor(private organisationsService: OrganisationsService) { }

  ngOnInit() {
    this.organisationsService.getActiveOrganisationDetails().subscribe((organisation) => {
      this.usersCount = organisation.usersCount;
    });
  }
}
