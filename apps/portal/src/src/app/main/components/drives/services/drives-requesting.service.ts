import { Injectable } from '@angular/core';
import { Student } from '../models/student';
import { Instructor } from '../models/instructor';
import { Drive } from '../models/drive';
import { StudentCourse } from '../models/student-course';
import { WorkingHours } from '../models/working-hours';
import { CalendarService } from 'src/app/shared/services/calendar-service';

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

  private studentCourses: StudentCourse[] = [
    { category: 'A', student: this.getStudentById(1), requiredDriveHours: 3 } as StudentCourse,
    { category: 'B', student: this.getStudentById(1), requiredDriveHours: 3 } as StudentCourse
  ];

  private instructors: Instructor[] = [
    { id: 1, firstName: 'Jerzy', lastName: 'Lisowski', categories: ['A', 'B'],
     workingHours: [
       {day: 1, startTime : '6:00', endTime: '18:00'},
       {day: 2, startTime : '6:00', endTime: '18:00'},
       {day: 3, startTime : '6:00', endTime: '18:00'},
       {day: 4, startTime : '6:00', endTime: '18:00'},
       {day: 5, startTime : '6:00', endTime: '18:00'},
      ] } as Instructor,
     { id: 2, firstName: 'Jan', lastName: 'Wokulski', categories: ['B'],
     workingHours: [
      {day: 6, startTime : '8:00', endTime: '16:00'},
      {day: 0, startTime : '8:00', endTime: '16:00'},
    ] } as Instructor,
  ];


  private drives: Drive[] = [
    {id: 1, instructor: this.getInstructorById(1), student: this.getStudentById(1), vehicle: 'Ford Mondeo (DOA 00709)',
    category: 'A', startDate: new Date(2020, 5, 3, 9), endDate: new Date(2020, 5, 3, 10), isAccepted: true, isFinalized: false } as Drive
  ];

  private minDriveDuration = 0.5;
  private maxDriveDuration = 3.0;

  constructor(private calendarService: CalendarService) {}

  // todo

  public getDriveMinDuration() {
    return this.minDriveDuration;
  }

  public getDriveDurations() {
    const durations = [];
    for (let i = this.minDriveDuration; i <= this.maxDriveDuration; i += this.minDriveDuration) {
      durations.push(i);
    }
    return durations;
  }

  public getAllInstructors() {
    return this.instructors;
  }

  public getCategoriesInstructors(categories: string[]) {
    return this.getAllInstructors()
      .filter(instructor => instructor.categories
      .some(category => categories.includes(category)));
  }

  public getInstructorPossibleCategories(instructorId: number, categories: string[]) {
    const instructor = this.getInstructorById(instructorId);
    const possibleCategories = [];
    for (const category of categories) {
      if (instructor.categories.includes(category)){
        possibleCategories.push(category);
      }
    }
    return possibleCategories;
  }

  public getStudentCategories(studentId) {
    const categories = [];
    this.studentCourses
      .filter(course => course.student.id === studentId)
      .every(course => categories.push(course.category));
    return categories;
  }

  getDrivesByInstructorId(instructorId: number): Drive[] {
    return this.drives
      .filter((x) => x.instructor.id === instructorId);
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
    const instructorDrives: Drive[] = this.getDrivesByInstructorId(instructorId);
    return this.calendarService.drivesToEvents(instructorDrives);
  }

  public createDrive(instructorId: number, studentId: number, startDate: Date, duration: number, category: string) {
    const instructor = this.getInstructorById(instructorId);
    const student = this.getStudentById(studentId);
    const endDate = new Date(startDate);
    endDate.setMinutes(endDate.getMinutes() + duration * 60);
    return new Drive(this.drives.length + 1, instructor, student, 'vehicle', category, startDate, endDate, false, false);
  }

  public addDriveEvent(drive: Drive) {
    if (this.canAddDriveEvent(drive)) {
      this.drives.push(drive);
      return true;
    }
    return false;
  }

  public canAddDriveEvent(newDrive: Drive) {
    const drives = this.getDrivesByInstructorId(newDrive.instructor.id);
    const event = this.calendarService.driveToEvent(newDrive);
    const events = this.calendarService.drivesToEvents(drives);
    return this.calendarService.canAddEvent(event, events) &&
      this.calendarService.isDateWithinWorkingHours(newDrive.startDate, newDrive.instructor.workingHours) &&
      this.calendarService.isDateWithinWorkingHours(newDrive.endDate, newDrive.instructor.workingHours);
  }



}
