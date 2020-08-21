import {StudentProfile} from './studentProfile';
import {UserOrganisation} from './user-organisation-model';
import {User} from './user-model';
import {Location} from './location';

export class Student {
  user: User;
  profile: StudentProfile;
  userOrganisation: UserOrganisation;
  location: Location;

  constructor(user: User, profile: StudentProfile, userOrganisation: UserOrganisation, location: Location) {
    this.user = user;
    this.profile = profile;
    this.userOrganisation = userOrganisation;
    this.location = location;
  }
}
