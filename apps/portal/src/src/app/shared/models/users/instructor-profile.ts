export class InstructorProfile {
  userId: string;
  irn: string;
  categories: string[];

  constructor(userId: string, irn: string, categories: string[]) {
    this.userId = userId;
    this.irn = irn;
    this.categories = categories;
  }
}
