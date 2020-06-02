export class Instructor {
  id: number;
  firstName: string;
  lastName: string;
  categories: string[];
  workingHoursFrom: string;
  workingHoursTo: string;

  constructor(id: number, firstName: string, lastName: string, categories: string[], workingHoursFrom: string, workingHoursTo: string) {
    this.id = id;
    this.firstName = firstName;
    this.lastName = lastName;
    this.categories = categories;
    this.workingHoursFrom = workingHoursFrom;
    this.workingHoursTo = workingHoursTo;
  }
}
