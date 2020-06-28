import {WorkingHours} from "./working-hours";

export class UserOrganisation {
    id: string;
    organisationId: string;
    userId: string;
    isOwner: boolean;
    isInstructor: boolean;
    isEmployee: boolean;
    isStudent: boolean;
    isActive: boolean;
    driveHours: number;
    driveHoursLimit: number;
    workingHours: WorkingHours[];

  public constructor(id: string, organisationId: string, userId: string, isOwner: boolean, isInstructor: boolean,
                     isEmployee: boolean, isStudent: boolean, isActive: boolean, driveHours: number,
                     driveHoursLimit: number, workingHours: WorkingHours[]) {
    this.id = id;
    this.organisationId = organisationId;
    this.userId = userId;
    this.isOwner = isOwner;
    this.isInstructor = isInstructor;
    this.isEmployee = isEmployee;
    this.isStudent = isStudent;
    this.isActive = isActive;
    this.driveHours = driveHours;
    this.driveHoursLimit = driveHoursLimit;
    this.workingHours = workingHours;
  }
}
