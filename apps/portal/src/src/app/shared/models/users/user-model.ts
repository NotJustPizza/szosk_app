export class User {
  id: string;
  pesel: string;
  name: string;
  surname: string;
  email: string;
  phone: string;
  isActive: boolean;
  studentProfile: string;
  employeeProfile: string;
  instructorProfile: string;

  constructor(id: string, pesel: string, name: string, surname: string, email: string,
              phone: string, isActive: boolean, studentProfile: string, employeeProfile: string, instructorProfile: string) {
    this.id = id;
    this.pesel = pesel;
    this.name = name;
    this.surname = surname;
    this.email = email;
    this.phone = phone;
    this.isActive = isActive;
    this.studentProfile = studentProfile;
    this.employeeProfile = employeeProfile;
    this.instructorProfile = instructorProfile;
  }
}
