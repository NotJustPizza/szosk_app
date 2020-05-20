import { Injectable } from "@angular/core";
import { Group } from "../models/group";
import { BaseGroup } from "../models/BaseGroup";
import { StudentsService } from "./students.service";
import { cloneDeep } from "lodash";

@Injectable({
  providedIn: "root",
})
export class StudentsGroupsService {
  private students = this.studentsService.getSimpleStudents();
  private groups = [
    {
      id: 1,
      name: "2020/07 grupa_1 (B)",
      students: [this.students[0], this.students[1], this.students[2]],
    },
    {
      id: 2,
      name: "2020/07 grupa_2 (B)",
      students: [
        this.students[2],
        this.students[5],
        this.students[7],
        this.students[6],
        this.students[3],
      ],
    },
    {
      id: 3,
      name: "2020/07 grupa_1 (A)",
      students: [this.students[8], this.students[5], this.students[9]],
    },
    {
      id: 4,
      name: "2020/08 grupa_1 (B)",
      students: [
        this.students[2],
        this.students[8],
        this.students[4],
        this.students[7],
      ],
    },
    {
      id: 5,
      name: "2020/09 grupa_1 (B)",
      students: [this.students[4], this.students[6]],
    },
  ];
  constructor(private studentsService: StudentsService) {}

  // todo
  public getGroups() {
    return cloneDeep(this.groups);
  }

  // todo
  public addGroup(group: BaseGroup) {
    const groupFromDb: Group = {
      id: this.groups.length + 1,
      name: group.name,
      students: this.studentsService.getSimpleStudentsByIds(group.students),
    };
    this.groups.push(groupFromDb);
    return true;
  }

  // todo
  public editGroup(groupToEdit: Group) {
    const group = this.groups.find((x) => x.id === groupToEdit.id);
    group.students = groupToEdit.students;
    group.name = groupToEdit.name;

    return true;
  }
}
