import { Component, OnInit, Input } from '@angular/core';
import { APP_ROUTES, ANY_ROLE_PERMISSIONS } from 'src/app/main/routes-config/routes-config';
import { AuthService } from 'src/app/auth/services/auth.service';
import { User, Roles } from 'src/app/auth/models/user';

@Component({
  selector: 'app-page-header',
  templateUrl: './page-header.component.html',
  styleUrls: ['./page-header.component.scss']
})
export class PageHeaderComponent implements OnInit {
  @Input() public addBtnPermissions: Roles[];
  @Input() public addBtnRedirectPath: string;
  @Input() public addBtnText: string;

  public APP_ROUTES = APP_ROUTES;
  public currentUser: User;

  constructor(private authService: AuthService) {
    if(!this.addBtnPermissions) {
      this.addBtnPermissions = ANY_ROLE_PERMISSIONS;
    }
   }

  ngOnInit() {
    this.authService.currentUser.subscribe(user => {
      this.currentUser = user;
    });
  }
}
