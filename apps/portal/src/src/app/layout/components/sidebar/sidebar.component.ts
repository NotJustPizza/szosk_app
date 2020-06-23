import { Component, OnInit } from '@angular/core';
import { Router } from '@angular/router';
import { Roles, User } from 'src/app/auth/models/user';
import { AuthService } from 'src/app/auth/services/auth.service';
import {
  APP_ROUTES
} from 'src/app/main/routes-config/routes-config';
import { OrganisationService } from 'src/app/auth/services/organisation.service';
import { Organisation } from 'src/app/auth/models/organisation';
import { allowContextMenu } from '@fullcalendar/core';
import { OrganisationOption } from './components/organisation-switcher/models/organisation';

@Component({
  selector: 'app-sidebar',
  templateUrl: './sidebar.component.html',
  styleUrls: ['./sidebar.component.scss'],
})
export class SidebarComponent implements OnInit {
  public menuItems: any[];
  public isCollapsed = true;
  public APP_ROUTES = APP_ROUTES;
  public currentUserRoles: Roles[];
  public organisations: OrganisationOption[] = [];
  public currentUser: User;
  public currentOrganisation: Organisation;

  public ownedOrganisations: Organisation[] = [];
  public notOwnedOrganisations: Organisation[] = [];

  constructor(
    private router: Router,
    private authService: AuthService,
    private organisationService: OrganisationService
  ) {}

  ngOnInit() {
    this.currentUser = this.authService.currentUser.value;
    this.organisationService.getUserOrganisations(this.currentUser.id).subscribe((myOrganisations) => {
      for(const organisation of myOrganisations) {
        this.ownedOrganisations.push(organisation);
      }
      this.organisationService.getOrganisations().subscribe((allOrganisations) => {
        for(const organisation of allOrganisations.filter(x => !this.organisations.find(y => y.uuid == x.uuid))) {
          this.notOwnedOrganisations.push(organisation);
        }
      });
    });
    this.currentOrganisation = this.authService.getCurrentOrganisation();

    this.router.events.subscribe((event) => {
      this.isCollapsed = true;
    });
  }

  public changeOrganisation(organisation: Organisation) {
    this.authService.saveOrganisation(organisation);
    this.currentOrganisation = organisation;
  }
}
