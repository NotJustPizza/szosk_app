import { Instructor } from './instructor';
import { Student } from './student';

export class Drive {
  id: number;
  instructor: Instructor;
  student: Student;
  vehicle: string;
  category: string;
  startDate: Date;
  endDate: Date;
  isAccepted: boolean;
  isFinalized: boolean;

  constructor(id: number, instructor: Instructor, student: Student, vehicle: string,
    category: string, startDate: Date, endDate: Date, isAccepted: boolean, isFinalized: boolean) {
    this.id = id;
    this.instructor = instructor;
    this.student = student;
    this.vehicle = vehicle;
    this.category = category;
    this.startDate = startDate;
    this.endDate = endDate;
    this.isAccepted = isAccepted;
    this.isFinalized = isFinalized;
  }

  startDateTimeString() {
    return this.startDate.toLocaleDateString() + ', godzina ' + this.startDate.toLocaleTimeString();
  }

  endDateTimeString() {
    return this.endDate.toLocaleDateString() + ', godzina ' + this.endDate.toLocaleTimeString();
  }
}
