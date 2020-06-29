import { Injectable } from '@angular/core';
import { Student } from '../models/student';
import { BehaviorSubject } from 'rxjs';
import { NgSelectStudent } from '../models/ng-select-student';
import { StudentPresence } from '../components/lectures/components/models/student-presence';

const LECTURE_STUDENTS = 'lectureStudents';
@Injectable({
  providedIn: 'root',
})
export class StudentsService {
  private dataSource = new BehaviorSubject<NgSelectStudent[]>(null);

  saveLectureStudents(students: NgSelectStudent[]) {
    this.dataSource.next(students);
    localStorage.setItem(LECTURE_STUDENTS, JSON.stringify(students))
  }

  public getLectureStudents() {
    let studentsJson = localStorage.getItem(LECTURE_STUDENTS);
    if(studentsJson) {
      const result: StudentPresence[] = [];
      const students = JSON.parse(studentsJson);

      for(let student of students) {
        result.push(
          {
            id: student.id,
            name: student.name,
            isPresent: false
          }
        );
      }

      return result;
    }

    return null;
  }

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

  constructor() {}

  // todo
  public getAll() {
    return this.students;
  }

  public getByIds(ids: number[]) {
    return this.students
      .filter((x) => ids.includes(x.id));
  }
}
