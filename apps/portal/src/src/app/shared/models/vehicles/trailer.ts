export class Trailer {
  id: string;
  name: string;
  organisationId: string;
  isActive: boolean;

  constructor(id: string, name: string, organisationId: string, isActive: boolean) {
    this.id = id;
    this.name = name;
    this.organisationId = organisationId;
    this.isActive = isActive;
  }
}
