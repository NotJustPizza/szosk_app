import { Component, OnInit } from '@angular/core';
import {
  STAFF_PERMISSIONS,
  APP_ROUTES,
  STUDENT_PERMISSIONS
} from '../../routes-config/routes-config';
import { AlertService } from '../../../shared/services/alert.service';
import { autoCloseOptions } from '../../../shared/models/alert/alert-options';

import { cloneDeep } from 'lodash';
import { GroupsService } from './services/groups.service';
import { NgSelectStudent } from './models/ng-select-student';
import { AuthService } from 'src/app/auth/services/auth.service';
import { Group } from './models/group';
import { NgbModal } from '@ng-bootstrap/ng-bootstrap';
import { PreviewComponent } from './components/preview/preview.component';
import { Router } from '@angular/router';
import {StudentGroupsService} from '../../../shared/services/student-groups/student-groups.service';
import {LectureGroup} from '../../../shared/models/student-groups/lecture-group';
import {StudentsService} from "../students/services/students.services";
import {User as Student} from "../../../shared/models/users/user-model";
import {UsersService} from "../../../shared/services/users/users.service";
import {User} from "../../../auth/models/user";
import {BillingsService} from "../../../shared/services/billings/billings.service";
import {Billing} from "../../../shared/models/billings/billing";
import {CategoriesService} from "../../../shared/services/categories/categories.service";
import {Category} from "../../../shared/models/categories/category";

@Component({
  selector: 'app-students-groups',
  templateUrl: './students-groups.component.html',
  styleUrls: ['./students-groups.component.scss'],
})
export class StudentsGroupsComponent implements OnInit {
  public STAFF_PERMISSIONS = STAFF_PERMISSIONS;
  public STUDENT_PERMISSIONS = STUDENT_PERMISSIONS;
  public APP_ROUTES = APP_ROUTES;
  public currentUser: User;
  public groups: LectureGroup[];
  private groupsCopy: LectureGroup[];
  public allStudents: Student[] = [];
  public activeUserBillings: Billing[] = [];
  public categories: Category[] = [];
  private studentUsersSelect;

  public collapseGroups = false;
  public searchValue = '';
  public filterNullResult = false;

  constructor(
    private groupService: GroupsService,
    private studentGroupsService: StudentGroupsService,
    private usersService: UsersService,
    private studentsService: StudentsService,
    private billingsService: BillingsService,
    private categoriesService: CategoriesService,
    private alertService: AlertService,
    private authService: AuthService,
    private modalService: NgbModal,
    private router: Router
  ) {}

  ngOnInit() {
    this.usersService.getActiveUser().subscribe((user) => {
      this.currentUser = user;
    });

     this.studentsService.getStudents().subscribe(students => {
      this.allStudents = students;
      this.studentUsersSelect = students.map((i: any) => { i.fullName = i.name + ' ' + i.surname; return i; });
    });

    // this.studentGroupsService.joinLectureGroup('ae86e1b7-d3d3-409b-910c-b9b6e93fda01').subscribe((r) => {
    //   console.log(r);
    // });

    this.studentGroupsService.getLectureGroupsFromActiveOrganisation().subscribe(groups => {
      this.groups = groups;
    });

    this.groupsCopy = cloneDeep(this.groups);

    this.billingsService.getActiveUserBillingsFromActiveOrganisation().subscribe(billings => {
      this.activeUserBillings = billings;
    });

    this.categoriesService.getCategoriesFromActiveOrganisation().subscribe(categories => {
      for (const category of categories) {
        this.categories.push(new Category(
          category.uuid,
          category.name
        ));
      }
    });
  }

  public saveGroupStudents(group: LectureGroup) {
    //this.groupService.edit(group.mapToStudentsGroup());
    //group.isEdited = false;
    const copy = this.groupsCopy.find((x) => x.id === group.id);
    copy.studentIds = group.studentIds;
    this.alertService.success('Zapisano kursantów', autoCloseOptions);
  }

  public onChangeStudents(group: LectureGroup) {
    const oldStudents =
      this.groupsCopy.find((x) => x.id === group.id).studentIds || [];
    if (this.areStudentsEdited(oldStudents, group.studentIds)) {
      //group.isEdited = false;
    } else {
      //group.isEdited = true;
    }
  }

  public onSearchClick() {
    const searchValue = this.searchValue.toLowerCase();

    if (searchValue === '') {
      this.groups = cloneDeep(this.groupsCopy);
      this.collapseGroups = false;
      this.filterNullResult = false;

      //for (const student of this.allStudents) {
      //  student.color = false;
      //}
      return;
    }

    const filteredStudents = this.allStudents.filter((x) =>
      x.name.toLowerCase().includes(searchValue)
    );
    //this.addColor(filteredStudents);
    //this.refreshGroups(filteredStudents);
  }

  private refreshGroups(filteredStudents: NgSelectStudent[]) {
    const filteredStudentsIds = filteredStudents.map((x) => x.id);

  }

  private addColor(filteredStudents: NgSelectStudent[]) {
    //for (const student of this.allStudents) {
    //  student.color = filteredStudents.includes(student);
    //}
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

  public joinGroup(groupId) {
    this.alertService.info(' Aby zapisać się na kurs dokonaj płatności w zakładce Moje rachunki', autoCloseOptions);
    this.router.navigate(['/' + APP_ROUTES.myBillings]);
  }

  public deleteGroup(id: number, e) {
    e.stopPropagation();
    e.preventDefault();
    this.groupService.delete(id);
    this.alertService.success('Usunięto kurs', autoCloseOptions);
    //this.groups = this.groups.filter(x => x.id !== id);
    //this.groupsCopy = this.groupsCopy.filter(x => x.id !== id);
  }

  public manageStudentGroups(students: NgSelectStudent[]) {
    //this.studentsService.saveLectureStudents(students);
    this.router.navigate(['/' + APP_ROUTES.lectures]);
  }

  private isGroupMember(groupId) {
    return this.groups.find(x => x.id === groupId).studentIds.some(s => s === this.currentUser.id);
  }

  private hasPendingJoinGroupBilling(groupId) {
    return this.activeUserBillings.some(b => b.comment.includes(groupId));
  }

  private canJoinGroup(groupId) {
    return !this.isGroupMember(groupId) && !this.hasPendingJoinGroupBilling(groupId);
  }
}
