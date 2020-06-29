
export class User {
  id: string;
  expiry: Date;
  token: string;
  username: string;
  lastRefreshDate: Date;
  roles: Roles[];
  temporaryRole: Roles;


  constructor(id, expiry, token, username, roles) {
    this.id = id;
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
