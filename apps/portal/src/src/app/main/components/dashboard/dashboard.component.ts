import { Component, OnInit } from '@angular/core';
import {UsersService} from '../../../shared/services/users/users.service';
import {AuthService} from '../../../auth/services/auth.service';
import {Roles} from '../../../auth/models/user';

@Component({
  selector: 'app-dashboard',
  templateUrl: './dashboard.component.html',
  styleUrls: ['./dashboard.component.scss']
})
export class DashboardComponent implements OnInit {

  private name = '';
  private roles = Roles;
  private role;
  constructor(private authService: AuthService, private usersService: UsersService) { }

  ngOnInit() {
    this.usersService.getUserByUserId(this.authService.currentUser.value.id).subscribe(
        (user) => {
         this.name = user.name;
      },
      (error) => {
          this.name = '';
      });
    this.authService.currentUser.subscribe((user) => {
      this.role = user.temporaryRole;
    });
  }
}
