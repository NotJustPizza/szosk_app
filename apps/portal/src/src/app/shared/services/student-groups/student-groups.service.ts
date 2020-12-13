import { Injectable } from '@angular/core';
import {HttpClient } from '@angular/common/http';
import {PlatformLocation} from '@angular/common';
import {RequestsService} from '../requests/requests.service';
import {LectureGroup} from "../../models/student-groups/lecture-group";
import {UsersService} from "../users/users.service";

@Injectable({
  providedIn: 'root',
})
export class StudentGroupsService {
  private backendUrl: string;

  constructor(
    private http: HttpClient,
    private requestsService: RequestsService,
    private usersService: UsersService,
    private location: PlatformLocation) {
     this.backendUrl = (this.location as any).location.origin;
  }

  public getActiveUserLectureGroupsFromActiveOrganisation() {
    const organisationId = this.usersService.getActiveOrganisation();
    const userId = this.usersService.getActiveUser().value.id;
    const url = `${this.backendUrl}/api/v1/lecture-groups?organisation=${organisationId}&student=${userId}`;
    return this.requestsService.getRequestAuthenticated(url);
  }

  public getLectureGroupsFromResponse(response) {
    const lectureGroups: LectureGroup[] = [];
    for (const lectureGroup of response) {
      lectureGroups.push(new LectureGroup(
        lectureGroup.uuid,
        lectureGroup.name,
        lectureGroup.organisation,
        lectureGroup.category,
        lectureGroup.students,
        lectureGroup.is_active,
      ));
    }
    return lectureGroups;
  }
}
