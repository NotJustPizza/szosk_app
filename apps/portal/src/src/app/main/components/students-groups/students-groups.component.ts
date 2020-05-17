import { Component, OnInit } from '@angular/core';
import { User } from 'src/app/auth/models/user';
import { STAFF_PERMISSIONS, APP_ROUTES } from '../../routes-config/routes-config';
import { AuthService } from 'src/app/auth/services/auth.service';
import { StudentsGroupsService } from './services/students-groups.service';
import { Group } from './models/group';
import { StudentsService } from './services/students.service';

@Component({
  selector: 'app-students-groups',
  templateUrl: './students-groups.component.html',
  styleUrls: ['./students-groups.component.scss']
})
export class StudentsGroupsComponent implements OnInit {
  public currentUser: User;
  public staffPermissions = STAFF_PERMISSIONS;
  public APP_ROUTES = APP_ROUTES;
  public groups: Group[];
  public allStudents: any;

  constructor(private authService: AuthService, private groupService: StudentsGroupsService, private studentsService: StudentsService) { }

  ngOnInit() {
    this.currentUser = this.authService.getCurrentUser();
    this.groups = this.groupService.getGroups();
    this.allStudents = this.studentsService.getSimpleStudents();
  }
}
