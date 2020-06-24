import {StudentProfile} from './studentProfile';
import {UserOrganisation} from '../../../../shared/models/users/user-organisation-model';
import {User} from '../../../../shared/models/users/user-model';
import {UserLocation} from '../../../../shared/models/users/user-locations';

export class Student {
  user: User;
  profile: StudentProfile;
  userOrganisation: UserOrganisation;
  location: UserLocation;

  constructor(user: User, profile: StudentProfile, userOrganisation: UserOrganisation, location: UserLocation) {
    this.user = user;
    this.profile = profile;
    this.userOrganisation = userOrganisation;
    this.location = location;
  }
}
