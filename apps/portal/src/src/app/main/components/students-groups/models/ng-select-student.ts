import { User } from "../../../../shared/models/users/user-model";

export class NgSelectStudent {
  id: string;
  name: string;
  color: boolean;

  constructor(student: User) {
    this.id = student.id;
    this.name = `${student.name} ${student.surname}`;
    this.color = false;
  }
}
