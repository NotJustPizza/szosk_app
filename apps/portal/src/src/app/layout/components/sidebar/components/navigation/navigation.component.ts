import { Component, OnInit } from '@angular/core';
import { Router } from '@angular/router';
import { AuthService } from 'src/app/auth/services/auth.service';
import { APP_ROUTES, ROUTES_PERMISSIONS } from 'src/app/main/routes-config/routes-config';
import { Roles, User } from 'src/app/auth/models/user';
import { NavigationService } from './services/navigation.service';

@Component({
  selector: 'app-navigation',
  templateUrl: './navigation.component.html',
  styleUrls: ['./navigation.component.css']
})
export class NavigationComponent implements OnInit {
  public APP_ROUTES = APP_ROUTES;
  public currentUserRoles: Roles[];
  public menuItems: any[];
  public currentUser: User;

  constructor(
    private router: Router,
    private authService: AuthService,
    private navigationService: NavigationService
  ) {}

  ngOnInit(): void {
    this.currentUser = this.authService.currentUser.value;
    this.currentUserRoles = this.currentUser.roles;
    this.menuItems = this.navigationService.getMenuItems();
  }
}
