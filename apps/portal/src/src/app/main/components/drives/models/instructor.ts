import { th } from "date-fns/locale";

export class Instructor {
  id: number;
  firstName: string;
  lastName: string;
  workingHoursFrom: string;
  workingHoursTo: string;

  constructor(id: number, firstName: string, lastName: string, workingHoursFrom: string, workingHoursTo: string) {
    this.id = id;
    this.firstName = firstName;
    this.lastName = lastName;
    this.workingHoursFrom = workingHoursFrom;
    this.workingHoursTo = workingHoursTo;
  }
}
