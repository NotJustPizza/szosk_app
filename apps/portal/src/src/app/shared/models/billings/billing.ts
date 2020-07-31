import {User} from '../users/user-model';

export class Billing {
  id: string;
  name: string;
  organisationId: string;
  studentId: string;
  student: User;
  billing: number;
  driveHours: number;
  dueDate: Date;
  paid: boolean;

  constructor(id: string, name: string, organisationId: string, studentId: string, billing: number, driveHours: number,
    dueDate: Date, paid: boolean) {
    this.id = id;
    this.name = name;
    this.organisationId = organisationId;
    this.studentId = studentId;
    this.billing = billing;
    this.driveHours = driveHours;
    this.dueDate = dueDate;
    this.paid = paid;
  }
}
