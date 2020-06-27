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

  public constructor(id: string, organisationId: string, userId: string, isOwner: boolean, isInstructor: boolean, isEmployee: boolean,
                     isStudent: boolean, isActive: boolean, driveHours: number, driveHoursLimit: number) {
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
  }
}
