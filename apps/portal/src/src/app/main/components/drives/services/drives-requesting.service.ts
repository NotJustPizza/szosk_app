import { Injectable } from '@angular/core';
import { Student } from '../models/student';
import { Instructor } from '../models/instructor';
import { Drive } from '../models/drive';

@Injectable({
  providedIn: 'root',
})
export class DrivesRequestingService {
  private students: Student[] = [
    { id: 1, firstName: 'Oskar', lastName: 'Lis' } as Student,
    { id: 2, firstName: 'Mikołaj', lastName: 'Górecki' } as Student,
    { id: 3, firstName: 'Leszek', lastName: 'Mazur' } as Student,
    { id: 4, firstName: 'Ariel', lastName: 'Mróz' } as Student,
    { id: 5, firstName: 'Antoni', lastName: 'Lewandowski' } as Student,
    { id: 6, firstName: 'Gniewomir', lastName: 'Sikora' } as Student,
    { id: 7, firstName: 'Aleks', lastName: 'Baran' } as Student,
    { id: 8, firstName: 'Franciszek', lastName: 'Kozłowski' } as Student,
    { id: 9, firstName: 'Kornel', lastName: 'Woźniak' } as Student,
    { id: 10, firstName: 'Kajetan', lastName: 'Andrzejewski' } as Student,
  ];

  private instructors: Instructor[] = [
    { id: 1, firstName: 'Jerzy', lastName: 'Lisowski', categories: ['A', 'B'],
     workingHoursFrom: '6:00', workingHoursTo: '16:00' } as Instructor,
     { id: 2, firstName: 'Jan', lastName: 'Wokulski', categories: ['B'],
      workingHoursFrom: '9:00', workingHoursTo: '16:00' } as Instructor,
  ];

  private drives: Drive[] = [
    {id: 1, instructor: this.getInstructorById(1), student: this.getStudentById(1), vehicle: 'Ford Mondeo (DOA 00709)',
    category: 'A', startDate: new Date(2020, 5, 3, 9), endDate: new Date(2020, 5, 3, 10), isAccepted: true, isFinalized: false } as Drive
  ];

  constructor() {}

  // todo

  public getAllInstructors() {
    return this.instructors;
  }

  getNotFinalizedByInstructorId(instructorId: number): Drive[] {
    return this.drives
      .filter((x) => x.instructor.id === instructorId && x.isFinalized === false);
  }

  getInstructorById(id: number) {
    return this.instructors
      .filter((x) => x.id === id)[0];
  }

  getStudentById(id: number) {
    return this.students
      .filter((x) => x.id === id)[0];
  }

  public getInstructorEvents(instructorId: number) {
    const instructorDrives: Drive[] = this.getNotFinalizedByInstructorId(instructorId);
    const driveEvents = [];
    // tslint:disable-next-line: forin
    for (const drive of instructorDrives) {
      const eventTitle = drive.isAccepted ? 'Termin zarezerwowany' : 'Termin oczekujący';
      const eventColor = drive.isAccepted ? '#ff8484' : '#c5ff68';
      driveEvents.push({id: drive.id, title: eventTitle,
      start: drive.startDate, end: drive.endDate, color: eventColor});
    }
    return driveEvents;
  }

  public createDrive(instructorId: number, studentId: number, startDate: Date, category: string) {
    const instructor = this.getInstructorById(instructorId);
    const student = this.getStudentById(studentId);
    const endDate = new Date(startDate);
    endDate.setHours(startDate.getHours() + 1);
    return new Drive(this.drives.length + 1, instructor, student, 'vehicle', category, startDate, endDate, false, false);
  }

  public addInstructorEvent(drive: Drive) {
    this.drives.push(drive);
  }
}
