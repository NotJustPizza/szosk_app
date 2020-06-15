import { Component, OnInit } from '@angular/core';
import { Roles } from 'src/app/auth/models/user';
import { AuthService } from 'src/app/auth/services/auth.service';
import { APP_ROUTES } from '../../routes-config/routes-config';

@Component({
  selector: 'app-user-profile',
  templateUrl: './user-profile.component.html',
  styleUrls: ['./user-profile.component.scss'],
})
export class UserProfileComponent implements OnInit {
  roles: any;
  currentRoles: string[];
  public APP_ROUTES = APP_ROUTES;
  constructor(private authService: AuthService) {}

  ngOnInit() {
    this.roles = [
      { role: Roles.Student, name: 'Student', checked: false },
      { role: Roles.Instructor, name: 'Instruktor', checked: false },
      { role: Roles.Employee, name: 'Pracownik', checked: false },
      { role: Roles.Director, name: 'Dyrektor', checked: false },
    ];

    this.authService.currentUser.subscribe((user) => {
      for (let role of user.roles) {
        this.roles.find((x) => x.role === role).checked = true;
      }
    });
  }

  public changeRole(e, role) {
    const isChecked = e.target.checked;
    role.checked = isChecked;
    const selectedRoles = this.roles
      .filter((x) => x.checked)
      .map((x) => x.role);
    if (!selectedRoles.length) {
      role.checked = true;
      window.location.reload();
      return;
    }

    this.authService.changeRole(selectedRoles);
    window.location.reload();
  }
}
