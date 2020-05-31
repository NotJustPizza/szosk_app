import { Injectable } from "@angular/core";
import { Group } from "../models/group";
import { StudentsService } from "./students.service";
import { cloneDeep } from "lodash";
import { AddGroup } from "../models/add-group";
import { Student } from "../models/student";
import { NgSelectStudent } from "../models/ng-select-student";

@Injectable({
  providedIn: "root",
})
export class GroupsService {
  private students = this.studentsService.getAll();
  private groups: Group[] = [
    {
      id: 1,
      name: '2020/07 grupa_1 (B)',
      category: 'A',
      instructor: 'Kamil Springer',
      availability: true,
      conductingWays: ['on-site'],
      meetingDates: 'dowolne',
      paymentTypes: ['prepayments-installments', 'whole'],
      paymentAmount: 2500,
      isAlreadyBought: false,
      students: [this.students[0], this.students[1], this.students[2]],
    },
    {
      id: 2,
      name: "2020/07 grupa_2 (B)",
      category: 'B',
      instructor: 'Julia Piasecka',
      availability: true,
      conductingWays: ['on-site'],
      meetingDates: 'dowolne',
      paymentTypes: ['prepayments-installments'],
      paymentAmount: 2500,
      isAlreadyBought: false,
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
      category: 'C',
      instructor: 'Antoni Leszczyński',
      availability: false,
      conductingWays: ['remote'],
      meetingDates: 'dowolne',
      paymentTypes: ['whole'],
      paymentAmount: 2500,
      isAlreadyBought: false,
      students: [this.students[8], this.students[5], this.students[9]],
    },
    {
      id: 4,
      name: "2020/08 grupa_1 (B)",
      category: 'D',
      instructor: 'Alan Witkowski',
      availability: true,
      conductingWays: ['on-site'],
      meetingDates: 'dowolne',
      paymentTypes: ['whole'],
      paymentAmount: 2500,
      isAlreadyBought: true,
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
      category: 'D',
      instructor: 'Alan Witkowski',
      availability: true,
      conductingWays: ['on-site'],
      meetingDates: 'dowolne',
      paymentTypes: ['whole'],
      paymentAmount: 2500,
      isAlreadyBought: true,
      students: [this.students[4], this.students[6]],
    },
  ];
  constructor(private studentsService: StudentsService) {}

  // todo
  public getAll() {
    return cloneDeep(this.groups);
  }

  public getById(id: number) {
    return this.groups.find(x => x.id === id);
  }

  // todo
  public add(group: AddGroup) {
    const groupFromDb: Group = {
      id: this.groups.length + 1,
      name: group.name,
      availability: group.availability,
      category: group.category,
      conductingWays: group.conductingWays,
      instructor: group.instructor,
      meetingDates: group.meetingDates,
      paymentAmount: group.paymentAmount,
      paymentTypes: group.paymentTypes,
      isAlreadyBought: false,
      students: this.studentsService.getByIds(group.students),
    };
    this.groups.push(groupFromDb);
    return true;
  }

  // todo
  public edit(groupToEdit: any) {
    const group = this.groups.find((x) => x.id === groupToEdit.id);
    group.students = groupToEdit.students;
    group.name = groupToEdit.name;
    group.availability = groupToEdit.availability;
    group.category = groupToEdit.category;
    group.conductingWays = groupToEdit.conductingWays;
    group.instructor = groupToEdit.instructor;
    group.meetingDates = groupToEdit.meetingDates;
    group.paymentAmount = groupToEdit.paymentAmount;
    group.paymentTypes = groupToEdit.paymentTypes;

    return true;
  }

  public delete(id: number) {
    this.groups = this.groups.filter(x => x.id !== id);

    return true;
  }
}
