import { Injectable } from '@angular/core';
import { Lecture, LectureGroup } from '../models/lecture';
import { StudentPresence } from '../components/models/student-presence';

@Injectable({
  providedIn: 'root'
})
export class LectureService {
  lectures = [
    {
      id: 1,
      name: 'Wykład - temat 1',
      state: 'Zaplanowane',
      startDate: new Date(),
      endDate: new Date(),
      note: 'notatka 1'
    },
    {
      id: 2,
      name: 'Wykład - temat 2',
      state: 'Zrealizowane',
      startDate: new Date(),
      endDate: new Date(),
      note: 'notatka 2'
    }
  ];

  lectureGroups = [
    {
      id: 1,
      lectureId: 1,
      students: []
    }
  ] as LectureGroup[];

  constructor() { }

  public getLectures() {
    return this.lectures;
  }

  public getById(id: number) {
    return this.lectures.find(x => x.id);
  }

  public addLecture(lecture: Lecture) {
    lecture.id = this.lectures.length + 1;
    this.lectures.push(lecture);
    return true;
  }

  public editLecture(lecture: Lecture) {
    let editedLecture = this.lectures.find(x => x.id == lecture.id);
    editedLecture.name = lecture.name;
    editedLecture.note = lecture.note;
    editedLecture.state = lecture.state;
    editedLecture.startDate = lecture.startDate;
    editedLecture.endDate = lecture.endDate;
    return true;
  }

  public deleteLecture(id: number) {
    this.lectures = this.lectures.filter(x => x.id != id);
  }

  public saveLecturePresence(lectureId: number, students: StudentPresence[]) {
    let lectureGroup = this.lectureGroups.find(x => x.lectureId == lectureId);
    if(!lectureGroup) {
      this.lectureGroups.push({
        id: this.lectureGroups.length,
        lectureId: lectureId,
        students: students
      });

      return;
    }

    lectureGroup.students = students;
  }

  public getLecturePresence(lectureId: number) {
    return this.lectureGroups.find(x => x.lectureId == lectureId)?.students;
  }
}
