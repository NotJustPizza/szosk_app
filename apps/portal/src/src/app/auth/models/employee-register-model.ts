import { BaseRegisterModel } from './base-register-model';
import {WorkingHours} from '../../shared/models/users/working-hours';

export class EmployeeRegisterModel extends BaseRegisterModel {
  organisationUuid: string;
  permissions: string[];
  position: string;
  instructor: boolean;
  instructorNumber: string;
  categories: string[];
  workingHours: WorkingHours[];

  public constructor(model: BaseRegisterModel, organisationUuid, permissions, position, instructor, instructorNumber, categories, workingHours) {
    super();
    this.id = model.id;
    this.password = model.password;
    this.name = model.name;
    this.surname = model.surname;
    this.pesel = model.pesel;
    this.location = model.location;
    this.email = model.email;
    this.phone = model.phone;
    this.organisationUuid = organisationUuid;
    this.permissions = permissions;
    this.position = position;
    this.instructor = instructor;
    this.instructorNumber = instructorNumber;
    this.categories = categories;
    this.workingHours = workingHours;
  }
}
