export class Vehicle {
  name: string;
  organisationId: string;
  categoryId: string;
  hasHook: boolean;
  isActive: boolean;

  constructor(name: string, organisationId: string, categoryId: string, hasHook: boolean, isActive: boolean) {
    this.name = name;
    this.organisationId = organisationId;
    this.categoryId = categoryId;
    this.hasHook = hasHook;
    this.isActive = isActive;
  }
}
