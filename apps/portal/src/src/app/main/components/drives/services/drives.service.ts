import { Injectable } from '@angular/core';
import { Student } from '../models/student';
import { Instructor } from '../models/instructor';
import { Drive } from '../models/drive';
import { DriveEvent } from '../models/drive-event';

@Injectable({
  providedIn: 'root',
})
export class DrivesService {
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
    category: 'A', startDate: new Date(2020, 6, 3, 9), endDate: new Date(2020, 6, 3, 10), isAccepted: true, isFinalized: false }
  ];

  constructor() {}

  // todo
  getNotFinalizedByInstructorId(id: number) {
    return this.drives
      .filter((x) => x.id === id && x.isFinalized === false);
  }

  getInstructorById(id: number) {
    return this.instructors
      .filter((x) => x.id === id)[0];
  }

  getStudentById(id: number) {
    return this.students
      .filter((x) => x.id === id)[0];
  }

  public getInstructorEvents(id: number) {
    return this.getNotFinalizedByInstructorId(id);
  }
}
