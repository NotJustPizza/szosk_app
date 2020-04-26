export class User {
  expiry: Date;
  token: string;
  username: string;
  lastRefreshDate: Date;

  constructor(expiry, token, username) {
    this.expiry = expiry;
    this.token = token;
    this.username = username;
    this.lastRefreshDate = new Date();
  }
}
