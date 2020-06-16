export class StudentProfile {
  id: string;
  pkk: string;
  driveHours: number;
  driveHoursLimit: number;

  constructor(id: string, pkk: string, driveHours: number, driveHoursLimit: number) {
    this.id = id;
    this.pkk = pkk;
    this.driveHours = driveHours;
    this.driveHoursLimit = driveHoursLimit;
  }
}
