import { NgSelectStudent } from "./ng-select-student";
import { Group } from "./group";
import { Student } from "./student";

export class StudentsGroupModel {
  id: number;
  name: string;
  students: NgSelectStudent[];
  isEdited = false;

  constructor(group: Group) {
    this.id = group.id;
    this.name = group.name;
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
