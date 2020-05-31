import { Student } from "./student";

export class Group {
  id: number;
  name: string;
  students: Student[];

  constructor(id: number, name: string, students: Student[]) {
    this.id = id;
    this.name = name;
    this.students = students;
  }
}
