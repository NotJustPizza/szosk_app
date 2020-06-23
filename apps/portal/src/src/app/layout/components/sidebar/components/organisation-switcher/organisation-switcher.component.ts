import { Component, OnInit, Input } from '@angular/core';
import { Organisation } from 'src/app/auth/models/organisation';
import { AuthService } from 'src/app/auth/services/auth.service';
import { OrganisationService } from 'src/app/auth/services/organisation.service';

@Component({
  selector: 'app-organisation-switcher',
  templateUrl: './organisation-switcher.component.html',
  styleUrls: ['./organisation-switcher.component.scss']
})
export class OrganisationSwitcherComponent implements OnInit {
  @Input() currentOrganisation: Organisation;
  public ownedOrganisations: Organisation[] = [];
  public notOwnedOrganisations: Organisation[] = [];

  constructor(
    private authService: AuthService,
    private organisationService: OrganisationService
  ) {}

  ngOnInit() {
    this.initOrganisations();
  }

  private initOrganisations() {
    const currentUserId = this.authService.currentUser.value.id;

    this.organisationService.getUserOrganisations(currentUserId).subscribe((myOrganisations) => {
      this.ownedOrganisations = myOrganisations;

      this.organisationService.getOrganisations().subscribe((allOrganisations) => {
        this.notOwnedOrganisations = allOrganisations.filter(x => !this.ownedOrganisations.find(y => y.uuid == x.uuid));
      });
    });
    this.currentOrganisation = this.authService.getCurrentOrganisation();
  }

  public changeOrganisation(organisation: Organisation) {
    this.authService.saveOrganisation(organisation);
    this.currentOrganisation = organisation;
  }
}
