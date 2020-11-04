import {User} from '../users/user-model';

export class Billing {
  id: string;
  comment: string;
  organisationId: string;
  studentId: string;
  student: User;
  amount: number;
  currency: string;
  driveHours: number;
  dueDate: Date;
  intentId: string;
  paid: boolean;

  constructor(id: string, comment: string, organisationId: string, studentId: string, amount: number,
              currency: string, driveHours: number, dueDate: Date, intentId: string, paid: boolean) {
    this.id = id;
    this.comment = comment;
    this.organisationId = organisationId;
    this.studentId = studentId;
    this.amount = amount;
    this.currency = currency;
    this.driveHours = driveHours;
    this.dueDate = dueDate;
    this.intentId = intentId;
    this.paid = paid;
  }
}
