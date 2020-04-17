export class User {
  expiry: Date;
  token: string;
  username: string;

  constructor(expiry, token, username) {
    this.expiry = expiry;
    this.token = token;
    this.username = username;
  }
}
