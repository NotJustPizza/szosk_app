import { Injectable } from '@angular/core';
import { BaseCourse } from '../models/base-course';
import { Course } from '../models/course';

@Injectable({
  providedIn: 'root'
})
export class CoursesService {
  private courses = [
    {
      id: 1,
      category: 'A',
      instructor: 'Kamil Springer',
      availability: true,
      conductingWays: ['on-site'],
      meetingDates: 'dowolne',
      paymentTypes: ['prepayments-installments', 'whole'],
      paymentAmount: 2500,
      isAlreadyBought: false
    },
    {
      id: 2,
      category: 'B',
      instructor: 'Julia Piasecka',
      availability: true,
      conductingWays: ['on-site'],
      meetingDates: 'dowolne',
      paymentTypes: ['prepayments-installments'],
      paymentAmount: 2500,
      isAlreadyBought: false
    },
    {
      id: 3,
      category: 'C',
      instructor: 'Antoni Leszczyński',
      availability: false,
      conductingWays: ['remote'],
      meetingDates: 'dowolne',
      paymentTypes: ['whole'],
      paymentAmount: 2500,
      isAlreadyBought: false
    },
    {
      id: 4,
      category: 'D',
      instructor: 'Alan Witkowski',
      availability: true,
      conductingWays: ['on-site'],
      meetingDates: 'dowolne',
      paymentTypes: ['whole'],
      paymentAmount: 2500,
      isAlreadyBought: true
    }
  ];
  constructor() { }

  // todo
  public getCourses() {
    return this.courses;
  }

  // todo
  public addCourse(course: BaseCourse) {
    const courseFromDb = course as Course;
    courseFromDb.id = this.courses.length + 1;
    this.courses.push(courseFromDb);
    return true;
  }

  public getCourse(id: number) {
    return this.courses.find(x => x.id === id);
  }

  // todo
  public editCourse(course: Course) {
    const courseFromDb = this.courses.find(x => x.id === course.id);
    if (!courseFromDb) {
      return false;
    }

    courseFromDb.availability = course.availability;
    courseFromDb.category = course.category;
    courseFromDb.conductingWays = course.conductingWays;
    courseFromDb.instructor = course.instructor;
    courseFromDb.isAlreadyBought = course.isAlreadyBought;
    courseFromDb.meetingDates = course.meetingDates;
    courseFromDb.paymentAmount = course.paymentAmount;
    courseFromDb.paymentTypes = course.paymentTypes;

    return true;
  }

  // todo
  public deleteCourse(id: number) {
    this.courses = this.courses.filter(x => x.id !== id);
  }
}
