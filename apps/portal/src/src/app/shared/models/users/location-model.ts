export class LocationModel {
    voivodeship: string;
    street: string;
    number: string;
    city: string;
    code: string;

  public constructor(voivodeship, street, number, city, code ) {
    this.voivodeship = voivodeship;
    this.street = street;
    this.number = number;
    this.city = city;
    this.code = code.replace('-', '');
  }
}
