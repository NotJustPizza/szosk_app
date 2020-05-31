import { Student } from "./student";

export class Group {
  id: number;
  name: string;
  students: Student[];
  category: string;
  instructor: string;
  availability: boolean;
  conductingWays: string[];
  meetingDates: string;
  paymentTypes: string[];
  paymentAmount: number;
  isAlreadyBought: boolean;

  constructor(id: number, name: string, students: Student[]) {
    this.id = id;
    this.name = name;
    this.students = students;
  }
}

export enum PAYMENT_TYPES {
  'prepayments-installments' = 'Zaliczka i raty',
  'installments' = 'Tylko raty',
  'whole' = 'Całość',
}

export enum CONDUCTING_WAYS {
  'on-site' = 'Na miejscu',
  'remote' = 'Zdalnie',
}
