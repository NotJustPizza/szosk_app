import { Injectable } from '@angular/core';
import { Group } from '../models/group';
import { BaseGroup } from '../models/BaseGroup';
import { StudentsService } from './students.service';

@Injectable({
  providedIn: 'root'
})
export class StudentsGroupsService {
  private groups = [
    {
      id: 1,
      name: '2020/07 grupa_1 (B)',
      students: null,
    }
  ];
  constructor(private studentsService: StudentsService) { }

  // todo
  public getGroups() {
    return this.groups;
  }

  // todo
  public addGroup(group: BaseGroup) {
    const groupFromDb: Group = {
      id: this.groups.length + 1,
      name: group.name,
      students: this.studentsService.getSimpleStudentsByIds(group.students)
    };
    this.groups.push(groupFromDb);
    return true;
  }
}
