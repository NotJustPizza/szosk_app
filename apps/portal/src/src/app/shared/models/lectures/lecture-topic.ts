export class LectureTopic {
  id: string;
  name: string;
  categoryId: string;
  isActive: boolean;

  constructor(id: string, name: string, categoryId: string, isActive: boolean) {
    this.id = id;
    this.name = name;
    this.categoryId = categoryId;
    this.isActive = isActive;
  }
}
