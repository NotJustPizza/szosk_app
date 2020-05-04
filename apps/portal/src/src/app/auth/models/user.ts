export class User {
  expiry: Date;
  token: string;
  username: string;
  lastRefreshDate: Date;
  role: Roles;

  constructor(expiry, token, username) {
    this.expiry = expiry;
    this.token = token;
    this.username = username;
    this.lastRefreshDate = new Date();
    this.role = Roles.Director;
  }

  public canSee(allowedRoles: Roles[]) {
    return allowedRoles.includes(this.role);
  }
}

export enum Roles {
  Director = 1,
  Employee = 2,
  Instructor = 3,
  Student = 4
}

export const STAFF_PERMISSIONS = [Roles.Director, Roles.Employee, Roles.Instructor];
export const ANY_ROLE_PERMISSIONS = [Roles.Director, Roles.Employee, Roles.Instructor, Roles.Student];
