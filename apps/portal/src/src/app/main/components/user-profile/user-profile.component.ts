import { Component, OnInit } from '@angular/core';
import { Roles } from 'src/app/auth/models/user';
import { AuthService } from 'src/app/auth/services/auth.service';

@Component({
  selector: 'app-user-profile',
  templateUrl: './user-profile.component.html',
  styleUrls: ['./user-profile.component.scss']
})
export class UserProfileComponent implements OnInit {
  roles: any;
  currentRole: string;
  constructor(private authService: AuthService) { }

  ngOnInit() {
    this.roles = [
      { role: Roles.Student, name: 'Student' },
      { role: Roles.Instructor, name: 'Instruktor' },
      { role: Roles.Employee, name: 'Pracownik' },
      { role: Roles.Director, name: 'Dyrektor' }
    ];
    const currentRole = this.authService.getCurrentUser().role;
    this.currentRole = this.roles.find(x => x.role === currentRole).name;
  }

  public changeRole(selectedRole: number) {
    this.authService.changeRole(selectedRole);
    this.currentRole = this.roles.find(x => x.role === selectedRole).name;
    window.location.reload();
  }
}
