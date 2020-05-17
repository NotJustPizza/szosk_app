export class Employee {
  organisation: string;
  id: number;
  name: string;
  surname: string;
  pesel: string;
  addressVoivodeship: string;
  addressStreet: string;
  addressNumber: string;
  addressCity: string;
  addressCode: string;
  email: string;
  phone: string;
  permissions: string[];
  position: string;
  instructor: boolean;
  instructorNumber: string;

  constructor(organisation, name, surname, pesel, addressVoivodeship, addressStreet,
              addressNumber, addressCity, addressCode, email, phone,
              permissions, position, instructor, instructorNumber) {
  this.organisation = organisation;
  this.name = name;
  this.surname = surname;
  this.pesel = pesel;
  this.addressVoivodeship = addressVoivodeship;
  this.addressStreet = addressStreet;
  this.addressNumber = addressNumber;
  this.addressCity = addressCity;
  this.addressCode = addressCode;
  this.email = email;
  this.phone = phone;
  this.permissions = permissions;
  this.position = position;
  this.instructor = instructor;
  this.instructorNumber = instructorNumber;
  }

}

