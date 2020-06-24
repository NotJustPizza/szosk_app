import {UserOrganisation} from './user-organisation-model';
import {User} from './user-model';
import {UserLocation} from './user-locations';
import {InstructorProfile} from './instructor-profile';

export class Student {
  user: User;
  profile: InstructorProfile;
  userOrganisation: UserOrganisation;
  location: UserLocation;

  constructor(user: User, profile: InstructorProfile, userOrganisation: UserOrganisation, location: UserLocation) {
    this.user = user;
    this.profile = profile;
    this.userOrganisation = userOrganisation;
    this.location = location;
  }
}
