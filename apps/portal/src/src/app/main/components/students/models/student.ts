import {StudentProfile} from './studentProfile';

export class Student {
  id: string;
  pesel: string;
  name: string;
  surname: string;
  email: string;
  phone: string;
  isActive: boolean;
  profile: StudentProfile;

  constructor(id: string, pesel: string, name: string, surname: string, email: string,
              phone: string, isActive: boolean, profile: StudentProfile) {
    this.id = id;
    this.pesel = pesel;
    this.name = name;
    this.surname = surname;
    this.email = email;
    this.phone = phone;
    this.isActive = isActive;
    this.profile = profile;
  }
}
