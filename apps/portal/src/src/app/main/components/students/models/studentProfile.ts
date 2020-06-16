export class StudentProfile {
  user_id: string;
  pkk: string;
  driveHours: number;
  driveHoursLimit: number;

  constructor(user_id: string, pkk: string, driveHours: number, driveHoursLimit: number) {
    this.user_id = user_id;
    this.pkk = pkk;
    this.driveHours = driveHours;
    this.driveHoursLimit = driveHoursLimit;
  }
}
