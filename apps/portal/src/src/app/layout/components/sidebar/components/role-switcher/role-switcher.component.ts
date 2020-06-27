import { Component, OnInit } from '@angular/core';
import { AuthService } from 'src/app/auth/services/auth.service';
import { Roles, User } from 'src/app/auth/models/user';
import { SidebarRole } from '../../models/sidebar-role';

@Component({
  selector: 'app-role-switcher',
  templateUrl: './role-switcher.component.html',
  styleUrls: ['./role-switcher.component.scss']
})
export class RoleSwitcherComponent implements OnInit {

  public currentUser: User;
  public currentRole: SidebarRole;
  public allUserRoles: SidebarRole[] = [];

  constructor(private authService: AuthService) { }

  ngOnInit() {
    this.currentUser = this.authService.currentUser.value;

    this.initAllUserRoles();
    this.currentRole = this.getCurrentRole();
  }

  private initAllUserRoles() {
    for(let role of this.currentUser.roles) {
      this.allUserRoles.push(new SidebarRole(role));
    }
  }

  private getCurrentRole() {
    if(this.currentUser.temporaryRole) {
      return new SidebarRole(this.currentUser.temporaryRole);
    }

    const rolesOrder = [Roles.Director, Roles.Employee, Roles.Instructor, Roles.Student];
    for(let role of rolesOrder) {
      if(this.currentUser.roles.includes(role)) {
        return new SidebarRole(role);
      }
    }
  }

  public changeTemporaryRole(role: SidebarRole) {
    this.currentRole = role;
    this.currentUser.temporaryRole = role.role;
    this.authService.saveUser(this.currentUser);
    window.location.reload();
  }
}
