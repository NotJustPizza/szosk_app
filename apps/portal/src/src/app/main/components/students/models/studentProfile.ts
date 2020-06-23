export class StudentProfile {
  id: string;
  userId: string;
  pkk: string;

  constructor(id: string, userId: string, pkk: string) {
    this.id = id;
    this.userId = userId;
    this.pkk = pkk;
  }
}
