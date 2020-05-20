import { Injectable } from '@angular/core';
import { Student } from '../models/student';

@Injectable({
  providedIn: 'root',
})
export class StudentsService {
  private students: Student[] = [
    { id: 1, firstName: 'Oskar', lastName: 'Lis' },
    { id: 2, firstName: 'Mikołaj', lastName: 'Górecki' },
    { id: 3, firstName: 'Leszek', lastName: 'Mazur' },
    { id: 4, firstName: 'Ariel', lastName: 'Mróz' },
    { id: 5, firstName: 'Antoni', lastName: 'Lewandowski' },
    { id: 6, firstName: 'Gniewomir', lastName: 'Sikora' },
    { id: 7, firstName: 'Aleks', lastName: 'Baran' },
    { id: 8, firstName: 'Franciszek', lastName: 'Kozłowski' },
    { id: 9, firstName: 'Kornel', lastName: 'Woźniak' },
    { id: 10, firstName: 'Kajetan', lastName: 'Andrzejewski' },
  ];

  constructor() {}

  // todo
  public getStudents() {
    return this.students;
  }

  public getSimpleStudents() {
    return this.students.map((x) => {
      return {
        id: x.id,
        name: x.firstName + ' ' + x.lastName,
      };
    });
  }

  public getSimpleStudentsByIds(ids: number[]) {
    return this.students
      .filter((x) => ids.includes(x.id))
      .map((x) => {
        return {
          id: x.id,
          name: x.firstName + ' ' + x.lastName,
        };
      });
  }
}
