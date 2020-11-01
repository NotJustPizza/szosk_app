export class Vehicle {
  id: string;
  name: string;
  organisationId: string;
  categoryId: string;
  hasHook: boolean;
  isActive: boolean;

  constructor(id: string, name: string, organisationId: string, categoryId: string, hasHook: boolean, isActive: boolean) {
    this.id = id;
    this.name = name;
    this.organisationId = organisationId;
    this.categoryId = categoryId;
    this.hasHook = hasHook;
    this.isActive = isActive;
  }
}
