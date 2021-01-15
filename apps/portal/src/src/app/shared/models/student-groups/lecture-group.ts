export class LectureGroup {
  id: string;
  name: string;
  organisationId: string;
  categoryId: string;
  studentIds: string[];
  isActive: boolean;

  constructor(id: string, name: string, organisationId: string, categoryId: string, studentIds: string[],
              isActive: boolean) {
    this.id = id;
    this.name = name;
    this.organisationId = organisationId;
    this.categoryId = categoryId;
    this.studentIds = studentIds;
    this.isActive = isActive;
  }
}

export class LectureGroupRow extends LectureGroup {
  isRowCollapsed = false;
}
