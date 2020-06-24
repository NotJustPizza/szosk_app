import {UserOrganisation} from './user-organisation-model';
import {User} from './user-model';
import {UserLocation} from './user-locations';
import {EmployeeProfile} from './employee-profile';

export class Employee {
  user: User;
  profile: EmployeeProfile;
  userOrganisation: UserOrganisation;
  location: UserLocation;

  constructor(user: User, profile: EmployeeProfile, userOrganisation: UserOrganisation, location: UserLocation) {
    this.user = user;
    this.profile = profile;
    this.userOrganisation = userOrganisation;
    this.location = location;
  }
}
