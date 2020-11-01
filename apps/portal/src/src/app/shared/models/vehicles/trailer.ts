export class Trailer {
  name: string;
  organisationId: string;
  isActive: boolean;

  constructor(name: string, organisationId: string, isActive: boolean) {
    this.name = name;
    this.organisationId = organisationId;
    this.isActive = isActive;
  }
}
