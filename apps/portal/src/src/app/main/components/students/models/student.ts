import {StudentProfile} from './studentProfile';
import {UserOrganisation} from '../../../../shared/models/users/user-organisation-model';
import {User} from '../../../../shared/models/users/user-model';

export class Student {
  user: User;
  profile: StudentProfile;
  userOrganisation: UserOrganisation;

  constructor(user: User, profile: StudentProfile, userOrganisation: UserOrganisation) {
    this.user = user;
    this.profile = profile;
    this.userOrganisation = userOrganisation;
  }
}
