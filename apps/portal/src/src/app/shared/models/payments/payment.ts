import {User} from '../users/user-model';
import {PaymentType} from './payment-type';

export class Payment {
  id: string;
  typeId: string;
  type: PaymentType;
  organisationId: string;
  studentId: string;
  student: User;
  date: Date;
  value: number;

  constructor(id: string, typeId: string, organisationId: string, studentId: string, date: Date, value: number) {
    this.id = id;
    this.typeId = typeId;
    this.organisationId = organisationId;
    this.studentId = studentId;
    this.date = date;
    this.value = value;
  }
}
