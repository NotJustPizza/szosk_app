export class UserLocation {
    id: string;
    address1: string;
    address2: string;
    zipCode: string;
    voivodeship: string;
    city: string;
    country: string;
    isPrimary: boolean;
    userId: string;
    organisationId: string;

  public constructor(id: string, address1: string, address2: string, zipCode: string, voivodeship: string,
                     city: string, country: string, isPrimary: boolean, userId: string, organisationId: string) {
    this.id = id;
    this.address1 = address1;
    this.address2 = address2;
    this.zipCode = zipCode.replace('-', '');
    this.voivodeship = voivodeship;
    this.city = city;
    this.country = country;
    this.isPrimary = isPrimary;
    this.userId = userId;
    this.organisationId = organisationId;
  }
}
