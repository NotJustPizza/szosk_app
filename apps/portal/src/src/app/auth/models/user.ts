export class User {
  expiry: Date;
  token: string;
  username: string;
  lastRefreshDate: Date;
  role: Roles;

  constructor(expiry, token, username, role) {
    this.expiry = expiry;
    this.token = token;
    this.username = username;
    this.lastRefreshDate = new Date();
    this.role = role;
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
