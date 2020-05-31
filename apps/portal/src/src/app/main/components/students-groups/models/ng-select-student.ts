import { Student } from "./student";

export class NgSelectStudent {
  id: number;
  name: string;
  color: boolean;

  constructor(student: Student) {
    this.id = student.id;
    this.name = `${student.firstName} ${student.lastName}`;
    this.color = false;
  }
}
