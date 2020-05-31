import { NgSelectStudent } from "./ng-select-student";
import { Group } from "./group";
import { Student } from "./student";

export class StudentsGroupModel {
  id: number;
  name: string;
  category: string;
  instructor: string;
  availability: boolean;
  conductingWays: string[];
  meetingDates: string;
  paymentTypes: string[];
  paymentAmount: number;
  isAlreadyBought: boolean;
  students: NgSelectStudent[];
  isEdited = false;

  constructor(group: Group) {
    this.id = group.id;
    this.name = group.name;
    this.category = group.category;
    this.instructor = group.instructor;
    this.availability = group.availability;
    this.conductingWays = group.conductingWays;
    this.meetingDates = group.meetingDates;
    this.paymentTypes = group.paymentTypes;
    this.paymentAmount = group.paymentAmount;
    this.isAlreadyBought = group.isAlreadyBought;
    this.students = [];

    for(const student of group.students) {
      this.students.push(new NgSelectStudent(student));
    }
  }

  public mapToStudentsGroup(): Group {
    const students: Student[] = [];
    for(const student of this.students) {
      const firstAndLastName = student.name.split(' ');
      students.push(new Student(student.id, firstAndLastName[0], firstAndLastName[1]));
    }

    return new Group(this.id, this.name, students);
  }
}
