import {UserOrganisation} from './user-organisation-model';
import {User} from './user-model';
import {Location} from './location';
import {EmployeeProfile} from './employee-profile';
import {InstructorProfile} from './instructor-profile';

export class Employee {
  user: User;
  profile: EmployeeProfile;
  instructorProfile: InstructorProfile;
  userOrganisation: UserOrganisation;
  location: Location;

  constructor(user: User, profile: EmployeeProfile, instructorProfile: InstructorProfile,
              userOrganisation: UserOrganisation, location: Location) {
    this.user = user;
    this.profile = profile;
    this.instructorProfile = instructorProfile;
    this.userOrganisation = userOrganisation;
    this.location = location;
  }
}
