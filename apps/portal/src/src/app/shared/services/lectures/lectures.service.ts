import { Injectable } from '@angular/core';
import {HttpClient } from '@angular/common/http';
import {PlatformLocation} from '@angular/common';
import {RequestsService} from '../requests/requests.service';
import {UsersService} from '../users/users.service';
import {map} from 'rxjs/operators';
import {Lecture} from '../../models/lectures/lecture';
import {LectureTopic} from "../../models/lectures/lecture-topic";

@Injectable({
  providedIn: 'root',
})
export class LecturesService {
  private backendUrl: string;

  constructor(
    private http: HttpClient,
    private requestsService: RequestsService,
    private usersService: UsersService,
    private location: PlatformLocation) {
     this.backendUrl = (this.location as any).location.origin;
  }

  public getLectures(lectureGroupId) {
    const url = `${this.backendUrl}/api/v1/lectures?group=${lectureGroupId}`;
    return this.requestsService.getRequestAuthenticated(url).pipe(
      map((response) => {
        return this.getLecturesFromResponse(response);
      })
    );
  }

  public getLectureById(lectureId: string) {
    const url = `${this.backendUrl}/api/v1/lectures/${lectureId}/`;
    return this.requestsService.getRequestAuthenticated(url).pipe(
      map((response) => {
        return this.getLectureFromResponse(response);
      })
    );
  }

  public createLecture(lecture: Lecture) {
    const url = `${this.backendUrl}/api/v1/lectures/`;
    const body = {
      name: lecture.name,
      group: lecture.groupId,
      instructor: lecture.instructorId,
      attendants: lecture.attendantIds,
      start_date: lecture.startDate,
      end_date: lecture.endDate,
      is_finalized: lecture.isFinalized,
    };
    return this.requestsService.postRequestAuthenticated(url, body);
  }

  public updateLecture(lecture: Lecture) {
    const url = `${this.backendUrl}/api/v1/lectures/${lecture.id}/`;
    const body = {
      name: lecture.name,
      group: lecture.groupId,
      instructor: lecture.instructorId,
      attendants: lecture.attendantIds,
      start_date: lecture.startDate,
      end_date: lecture.endDate,
      is_finalized: lecture.isFinalized,
    };
    return this.requestsService.putRequestAuthenticated(url, body);
  }

  public getLectureTopics(categoryId) {
    const url = `${this.backendUrl}/api/v1/lecture-topics?category=${categoryId}`;
    return this.requestsService.getRequestAuthenticated(url).pipe(
      map((response) => {
        return this.getLectureTopicsFromResponse(response);
      })
    );
  }

  public getLectureTopicFromResponse(response) {
    return new LectureTopic(
        response.uuid,
        response.name,
        response.category,
        response.is_active,
    );
  }

  public getLectureTopicsFromResponse(response) {
    const lectureTopics: LectureTopic[] = [];
    for (const lectureTopic of response) {
      lectureTopics.push(this.getLectureTopicFromResponse(lectureTopic));
    }
    return lectureTopics;
  }

  public getLectureFromResponse(response) {
    return new Lecture(
        response.uuid,
        response.name,
        response.group,
        response.instructor,
        response.attendants,
        new Date(response.start_date),
        new Date(response.end_date),
        response.is_finalized,
    );
  }

  public getLecturesFromResponse(response) {
    const lectures: Lecture[] = [];
    for (const lecture of response) {
      lectures.push(this.getLectureFromResponse(lecture));
    }
    return lectures;
  }
}
