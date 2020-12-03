import {User} from '../users/user-model';

export class StripePayment {
  id: string;
  paid: boolean;
  amount: number;
  currency: string;
  date: Date;
  receiptEmail: string;
  paymentMethod: string;
  paymentIntent: string;
  studentId: string;
  student: User;

  constructor(id: string, paid: boolean, amount: number, currency: string, date: Date, receiptEmail: string,
              paymentMethod: string, paymentIntent: string, studentId: string) {
    this.id = id;
    this.paid = paid;
    this.amount = amount;
    this.currency = currency;
    this.date = date;
    this.receiptEmail = receiptEmail;
    this.paymentMethod = paymentMethod;
    this.paymentIntent = paymentIntent;
    this.studentId = studentId;
  }
}
