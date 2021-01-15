import { Component, OnInit } from "@angular/core";
import {
  STAFF_PERMISSIONS,
  APP_ROUTES,
  STUDENT_PERMISSIONS,
} from "../../routes-config/routes-config";
import { AlertService } from "../../../shared/services/alert.service";
import { autoCloseOptions } from "../../../shared/models/alert/alert-options";

import { cloneDeep } from "lodash";
import { NgSelectStudent } from "./models/ng-select-student";
import { AuthService } from "src/app/auth/services/auth.service";
import { Group } from "./models/group";
import { NgbModal } from "@ng-bootstrap/ng-bootstrap";
import { PreviewComponent } from "./components/preview/preview.component";
import { Router } from "@angular/router";
import { StudentGroupsService } from "../../../shared/services/student-groups/student-groups.service";
import {
  LectureGroup,
  LectureGroupRow,
} from "../../../shared/models/student-groups/lecture-group";
import { StudentsService } from "../students/services/students.services";
import { User as Student } from "../../../shared/models/users/user-model";
import { UsersService } from "../../../shared/services/users/users.service";
import { User } from "../../../auth/models/user";
import { BillingsService } from "../../../shared/services/billings/billings.service";
import { Billing } from "../../../shared/models/billings/billing";
import { CategoriesService } from "../../../shared/services/categories/categories.service";
import { Category } from "../../../shared/models/categories/category";

@Component({
  selector: "app-students-groups",
  templateUrl: "./students-groups.component.html",
  styleUrls: ["./students-groups.component.scss"],
})
export class StudentsGroupsComponent implements OnInit {
  public STAFF_PERMISSIONS = STAFF_PERMISSIONS;
  public STUDENT_PERMISSIONS = STUDENT_PERMISSIONS;
  public APP_ROUTES = APP_ROUTES;
  public currentUser: User;
  public groups: LectureGroupRow[];
  private groupsCopy: LectureGroupRow[];
  public allStudents: Student[] = [];
  public activeUserBillings: Billing[] = [];
  public categories: Category[] = [];
  private studentUsersSelect: NgSelectStudent[];
  private studentUsersSelectCopy: NgSelectStudent[];

  public searchStudentValue = "";
  public searchGroupValue = "";

  constructor(
    private studentGroupsService: StudentGroupsService,
    private usersService: UsersService,
    private studentsService: StudentsService,
    private billingsService: BillingsService,
    private categoriesService: CategoriesService,
    private alertService: AlertService,
    private modalService: NgbModal,
    private router: Router
  ) {}

  ngOnInit() {
    this.usersService.getActiveUser().subscribe((user) => {
      this.currentUser = user;
    });

    this.studentsService.getStudents().subscribe((students) => {
      this.allStudents = students;
      this.studentUsersSelect = students.map(
        (student) => new NgSelectStudent(student)
      );
      this.studentUsersSelectCopy = cloneDeep(this.studentUsersSelect);
    });

    this.studentGroupsService
      .getLectureGroupsFromActiveOrganisation()
      .subscribe((groups) => {
        this.groups = groups as LectureGroupRow[];
        this.groupsCopy = cloneDeep(this.groups);
      });

    this.billingsService
      .getActiveUserBillingsFromActiveOrganisation()
      .subscribe((billings) => {
        this.activeUserBillings = billings;
      });

    this.categoriesService
      .getCategoriesFromActiveOrganisation()
      .subscribe((categories) => {
        for (const category of categories) {
          this.categories.push(new Category(category.uuid, category.name));
        }
      });
  }

  public saveGroupStudents(group: LectureGroup) {
    const copy = this.groupsCopy.find((x) => x.id === group.id);
    copy.studentIds = group.studentIds;
    this.alertService.success("Zapisano kursantów", autoCloseOptions);
  }

  public onSearchClick() {
    const searchStudentValue = this.searchStudentValue.toLowerCase();

    if(this.searchGroupValue != "") {
      this.groups = cloneDeep(this.groupsCopy).filter(group => group.name.toLowerCase().includes(this.searchGroupValue.toLowerCase()));
    }
    else {
      this.groups = cloneDeep(this.groupsCopy);
    }

    if (searchStudentValue === "") {
      this.studentUsersSelect = cloneDeep(this.studentUsersSelectCopy);
      return;
    }

    const filteredStudents = this.studentUsersSelectCopy.filter((x) =>
      x.name.toLowerCase().includes(searchStudentValue)
    );
    this.addColor(filteredStudents);
    this.refreshGroups(filteredStudents);
  }

  private refreshGroups(filteredStudents: NgSelectStudent[]) {
    const groupsIdsWithFilteredStudents = this.groupsCopy.filter((group) =>
      group.studentIds.find((studentInGroupId) =>
        filteredStudents.find(
          (filteredStudent) => filteredStudent.id == studentInGroupId
        )
      )
    ).map(group => group.id);
    this.groups.forEach((group) =>
    groupsIdsWithFilteredStudents.includes(group.id) ? (group.isRowCollapsed = true) : null
    );
  }

  private addColor(filteredStudents: NgSelectStudent[]) {
    for (const student of this.studentUsersSelect) {
      student.color = filteredStudents.find(filteredStudent => filteredStudent.id == student.id) != null;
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

  public joinGroup(groupId) {
    this.studentGroupsService.joinLectureGroup(groupId).subscribe((r) => {
      this.alertService.info(
        " Aby zapisać się na kurs dokonaj płatności w zakładce Moje rachunki",
        autoCloseOptions
      );
      this.router.navigate(["/" + APP_ROUTES.myBillings]);
    });
  }

  public deleteGroup(id: number, e) {
    e.stopPropagation();
    e.preventDefault();
    // this.groupService.delete(id);
    this.alertService.success("Usunięto kurs", autoCloseOptions);
    // this.groups = this.groups.filter(x => x.id !== id);
    // this.groupsCopy = this.groupsCopy.filter(x => x.id !== id);
  }

  public manageGroup(groupId) {
    this.router.navigate(["/" + APP_ROUTES.lectures + `/${groupId}`]);
  }

  private isGroupMember(groupId) {
    return this.groups
      .find((x) => x.id === groupId)
      .studentIds.some((s) => s === this.currentUser.id);
  }

  private hasPendingJoinGroupBilling(groupId) {
    return this.activeUserBillings.some(
      (b) => b.comment.includes(groupId) && b.paid === false
    );
  }

  public canJoinGroup(groupId) {
    return (
      !this.isGroupMember(groupId) && !this.hasPendingJoinGroupBilling(groupId)
    );
  }
}
