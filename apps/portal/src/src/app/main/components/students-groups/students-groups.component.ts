import { Component, OnInit } from '@angular/core';
import {
  STAFF_PERMISSIONS,
  APP_ROUTES,
} from '../../routes-config/routes-config';
import { StudentsService } from './services/students.service';
import { AlertService } from '../../../shared/services/alert.service';
import { autoCloseOptions } from '../../../shared/models/alert/alert-options';

import { cloneDeep } from 'lodash';
import { StudentsGroupModel } from './models/students-group-model';
import { GroupsService } from './services/groups.service';
import { NgSelectStudent } from './models/ng-select-student';
import { User } from 'src/app/auth/models/user';
import { AuthService } from 'src/app/auth/services/auth.service';
import { Group } from './models/group';
import { NgbModal } from '@ng-bootstrap/ng-bootstrap';
import { PreviewComponent } from './components/preview/preview.component';
import { Router } from '@angular/router';
import {StudentGroupsService} from "../../../shared/services/student-groups/student-groups.service";

@Component({
  selector: 'app-students-groups',
  templateUrl: './students-groups.component.html',
  styleUrls: ['./students-groups.component.scss'],
})
export class StudentsGroupsComponent implements OnInit {
  public STAFF_PERMISSIONS = STAFF_PERMISSIONS;
  public APP_ROUTES = APP_ROUTES;
  public currentUser: User;
  public groups: StudentsGroupModel[];
  private groupsCopy: StudentsGroupModel[];
  public allStudents: NgSelectStudent[];

  public collapseGroups = false;
  public searchValue = '';
  public filterNullResult = false;

  constructor(
    private groupService: GroupsService,
    private studentGroupsService: StudentGroupsService,
    private studentsService: StudentsService,
    private alertService: AlertService,
    private authService: AuthService,
    private modalService: NgbModal,
    private router: Router
  ) {}

  ngOnInit() {
    this.authService.currentUser.subscribe((user) => {
      this.currentUser = user;
    });

    this.groups = this.groupService
      .getAll()
      .map((x) => new StudentsGroupModel(x));
    this.groupsCopy = cloneDeep(this.groups);
    this.allStudents = this.studentsService
      .getAll()
      .map((x) => new NgSelectStudent(x));
  }

  public saveGroupStudents(group: StudentsGroupModel) {
    this.groupService.edit(group.mapToStudentsGroup());
    group.isEdited = false;
    const copy = this.groupsCopy.find((x) => x.id == group.id);
    copy.students = group.students;
    this.alertService.success('Zapisano kursantów', autoCloseOptions);
  }

  public onChangeStudents(group: StudentsGroupModel) {
    const oldStudents =
      this.groupsCopy.find((x) => x.id === group.id).students || [];
    if (this.areStudentsEdited(oldStudents, group.students)) {
      group.isEdited = false;
    } else {
      group.isEdited = true;
    }
  }

  public onSearchClick() {
    const searchValue = this.searchValue.toLowerCase();

    if (searchValue === '') {
      this.groups = cloneDeep(this.groupsCopy);
      this.collapseGroups = false;
      this.filterNullResult = false;

      for (let student of this.allStudents) {
        student.color = false;
      }
      return;
    }

    const filteredStudents = this.allStudents.filter((x) =>
      x.name.toLowerCase().includes(searchValue)
    );
    this.addColor(filteredStudents);
    this.refreshGroups(filteredStudents);
  }

  private refreshGroups(filteredStudents: NgSelectStudent[]) {
    const filteredStudentsIds = filteredStudents.map((x) => x.id);
    const filteredGroups = this.groupsCopy.filter((x) =>
      x.students?.find((y) => filteredStudentsIds.includes(y.id))
    );

    if (filteredGroups.length) {
      this.groups = cloneDeep(filteredGroups);
      this.collapseGroups = true;
    } else {
      this.groups = [];
      this.filterNullResult = true;
    }
  }

  private addColor(filteredStudents: NgSelectStudent[]) {
    for (const student of this.allStudents) {
      student.color = filteredStudents.includes(student);
    }
  }

  private areStudentsEdited(oldStudents, newStudents) {
    if (oldStudents === newStudents) {
      return true;
    }
    if (oldStudents == null || newStudents == null) {
      return false;
    }
    if (oldStudents.length !== newStudents.length) {
      return false;
    }

    for (let i = 0; i < newStudents.length; ++i) {
      if (oldStudents[i].id !== newStudents[i].id) {
        return false;
      }
    }
    return true;
  }

  openModal(group: Group, e) {
    e.stopPropagation();
    e.preventDefault();
    const modalRef = this.modalService.open(PreviewComponent);
    modalRef.componentInstance.group = group;
  }

  public deleteGroup(id: number, e) {
    e.stopPropagation();
    e.preventDefault();
    this.groupService.delete(id);
    this.alertService.success('Usunięto kurs', autoCloseOptions);
    this.groups = this.groups.filter(x => x.id !== id);
    this.groupsCopy = this.groupsCopy.filter(x => x.id !== id);
  }

  public manageStudentGroups(students: NgSelectStudent[]) {
    this.studentsService.saveLectureStudents(students);
    this.router.navigate(['/' + APP_ROUTES.lectures]);
  }
}
