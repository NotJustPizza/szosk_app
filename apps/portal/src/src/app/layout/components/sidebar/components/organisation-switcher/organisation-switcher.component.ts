import { Component, OnInit, Input } from '@angular/core';
import { Organisation } from 'src/app/auth/models/organisation';
import { AuthService } from 'src/app/auth/services/auth.service';
import { OrganisationService } from 'src/app/auth/services/organisation.service';
import { NgbModal } from '@ng-bootstrap/ng-bootstrap';
import { NotOwnedOrganisationsModalComponent } from './components/not-owned-organisations-modal/not-owned-organisations-modal.component';

@Component({
  selector: 'app-organisation-switcher',
  templateUrl: './organisation-switcher.component.html',
  styleUrls: ['./organisation-switcher.component.scss']
})
export class OrganisationSwitcherComponent implements OnInit {
  @Input() currentOrganisation: Organisation;
  public ownedOrganisations: Organisation[] = [];
  public notOwnedOrganisations: Organisation[] = [];
  private currentUserId;

  constructor(
    private authService: AuthService,
    private organisationService: OrganisationService,
    private modalService: NgbModal
  ) {}

  ngOnInit() {
    this.initOrganisations();
  }

  private initOrganisations() {
    this.currentUserId = this.authService.currentUser.value.id;

    this.organisationService.getUserOrganisations(this.currentUserId).subscribe((myOrganisations) => {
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
    this.authService.initializeActiveUserRoles();
  }

  public showNotOwnedOrganisationsModal() {
    const modalRef = this.modalService.open(NotOwnedOrganisationsModalComponent);
    modalRef.componentInstance.organisations = this.notOwnedOrganisations;
    modalRef.componentInstance.userId = this.currentUserId;
  }

  public truncateLongOrganisationNames(organisationName: string) {
    if(organisationName.length > 22) {
      return organisationName.substr(0, 19) + '...';
    }

    return organisationName;
  }
}
