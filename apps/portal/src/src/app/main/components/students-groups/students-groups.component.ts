import { Component, OnInit } from "@angular/core";
import { User } from "src/app/auth/models/user";
import {
  STAFF_PERMISSIONS,
  APP_ROUTES,
} from "../../routes-config/routes-config";
import { AuthService } from "src/app/auth/services/auth.service";
import { StudentsGroupsService } from "./services/students-groups.service";
import { StudentsService } from "./services/students.service";
import { StudentsGroups } from "./models/studentsGroups";
import { AlertService } from "../../../shared/services/alert.service";
import { autoCloseOptions } from "../../../shared/models/alert/alert-options";

import { cloneDeep } from "lodash";

@Component({
  selector: "app-students-groups",
  templateUrl: "./students-groups.component.html",
  styleUrls: ["./students-groups.component.scss"],
})
export class StudentsGroupsComponent implements OnInit {
  public currentUser: User;
  public staffPermissions = STAFF_PERMISSIONS;
  public APP_ROUTES = APP_ROUTES;
  public groups: StudentsGroups[];
  public allStudents: any;
  public groupsCopy: StudentsGroups[];
  public showAll = false;
  public searchValue = "";
  public filterNullResult = false;

  constructor(
    private authService: AuthService,
    private groupService: StudentsGroupsService,
    private studentsService: StudentsService,
    private alertService: AlertService
  ) {}

  ngOnInit() {
    this.currentUser = this.authService.getCurrentUser();
    this.groups = this.groupService.getGroups() as StudentsGroups[];
    this.groupsCopy = cloneDeep(this.groups);
    this.allStudents = this.studentsService.getSimpleStudents();
  }

  public saveGroupStudents(group: StudentsGroups) {
    this.groupService.editGroup(group);
    group.edit = false;
    const copy = this.groupsCopy.find((x) => x.id == group.id);
    copy.students = group.students;
    this.alertService.success("Zapisano kursantów", autoCloseOptions);
  }

  public onChangeStudents(group: StudentsGroups) {
    const oldStudents =
      this.groupsCopy.find((x) => x.id === group.id).students || [];
    if (this.areStudentsEdited(oldStudents, group.students)) {
      group.edit = false;
    } else {
      group.edit = true;
    }
  }

  public onSearchClick() {
    if (this.searchValue === "") {
      this.groups = cloneDeep(this.groupsCopy);
      this.showAll = false;
      this.filterNullResult = false;
      return;
    }

    const students = this.allStudents
      .filter((x) => x.name.toLowerCase().includes(this.searchValue))
      .map((x) => x.id);
    const result = this.groupsCopy.filter((x) =>
      x.students?.find((y) => students.includes(y.id))
    );

    if (result.length) {
      this.groups = cloneDeep(result);
      this.showAll = true;
    } else {
      this.groups = [];
      this.filterNullResult = true;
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
}
