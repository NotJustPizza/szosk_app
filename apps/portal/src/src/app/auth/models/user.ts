import { Organisation } from "./organisation";

export class User {
  expiry: Date;
  token: string;
  username: string;
  lastRefreshDate: Date;
  roles: Roles[];
  organisation: Organisation;
  temporaryRole: Roles;


  constructor(expiry, token, username, roles) {
    this.expiry = expiry;
    this.token = token;
    this.username = username;
    this.lastRefreshDate = new Date();
    this.roles = roles;
  }

  public canSee(allowedRoles: Roles[]) {
    if(this.temporaryRole) {
      return allowedRoles.includes(this.temporaryRole);
    }
    return allowedRoles.find(x => this.roles.find(y => y === x));
  }
}

export enum Roles {
  Director = 1,
  Employee = 2,
  Instructor = 3,
  Student = 4
}
