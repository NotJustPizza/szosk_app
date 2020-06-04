import { Student } from "./student";

export class StudentCourse {
  category: string;
  student: Student;
  requiredDriveHours: number;

  constructor(category: string, student: Student, requiredDriveHours: number) {
    this.category = category;
    this.student = student;
    this.requiredDriveHours = requiredDriveHours;
  }
}
