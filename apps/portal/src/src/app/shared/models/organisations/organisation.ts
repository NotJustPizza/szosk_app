import {Location} from '../users/location';
import {WorkingHours} from "../users/working-hours";

export class Organisation {
  id: string;
  nip: string;
  name: string;
  email: string;
  phone: string;
  defaultBilling: number;
  isActive: boolean;
  categories: string[];
  workDays: WorkingHours[];
  usersCount: number;

  constructor(id: string, nip: string, name: string, email: string, phone: string, defaultBilling: number,
              isActive: boolean, categories: string[], workDays: WorkingHours[], usersCount: number) {
    this.id = id;
    this.nip = nip;
    this.name = name;
    this.email = email;
    this.phone = phone;
    this.defaultBilling = defaultBilling;
    this.isActive = isActive;
    this.categories = categories;
    this.workDays = workDays;
    this.usersCount = usersCount;
  }
}
