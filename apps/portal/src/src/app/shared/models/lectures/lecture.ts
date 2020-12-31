export class Lecture {
  id: string;
  name: string;
  groupId: string;
  instructorId: string;
  attendantIds: string[];
  startDate: Date;
  endDate: Date;
  isFinalized: boolean;

  constructor(id: string, name: string, groupId: string, instructorId: string, attendantIds: string[], startDate: Date,
              endDate: Date, isFinalized: boolean) {
    this.id = id;
    this.name = name;
    this.groupId = groupId;
    this.instructorId = instructorId;
    this.attendantIds = attendantIds;
    this.startDate = startDate;
    this.endDate = endDate;
    this.isFinalized = isFinalized;
  }
}
