import {WorkingHours} from '../../../../shared/models/users/working-hours';

export class Instructor {
  id: number;
  firstName: string;
  lastName: string;
  categories: string[];
  workingHours: WorkingHours[];

  constructor(id: number, firstName: string, lastName: string, categories: string[], workingHours: WorkingHours[]) {
    this.id = id;
    this.firstName = firstName;
    this.lastName = lastName;
    this.categories = categories;
    this.workingHours = workingHours;
  }
}
