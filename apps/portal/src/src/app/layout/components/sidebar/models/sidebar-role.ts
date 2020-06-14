import { Roles } from "src/app/auth/models/user";

export class SidebarRole {
  name: string;
  role: Roles;

  constructor(role: Roles) {
    this.role = role;

    switch(role) {
      case Roles.Director:
        this.name = 'Dyrektor';
        break;
      case Roles.Employee:
        this.name = 'Pracownik';
        break;
      case Roles.Instructor:
        this.name = 'Instruktor';
        break;
      case Roles.Student:
        this.name = 'Kursant';
        break;
    }
  }
}
