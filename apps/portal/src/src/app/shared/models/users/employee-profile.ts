export class EmployeeProfile {
  userId: string;
  position: string;

  constructor(userId: string, position: string) {
    this.userId = userId;
    this.position = position;
  }
}
