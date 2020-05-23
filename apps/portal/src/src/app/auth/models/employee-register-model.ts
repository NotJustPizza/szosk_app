import { BaseRegisterModel } from './base-register-model';

export class EmployeeRegisterModel extends BaseRegisterModel {
  organisationUuid: string;
  permissions: string[];
  position: string;
  instructor: boolean;
  instructorNumber: string;

  public constructor(model: BaseRegisterModel, organisationUuid, permissions, position, instructor, instructorNumber) {
    super();
    this.id = model.id;
    this.password = model.password;
    this.name = model.name;
    this.surname = model.surname;
    this.pesel = model.pesel;
    this.addressVoivodeship = model.addressVoivodeship;
    this.addressStreet = model.addressStreet;
    this.addressNumber = model.addressNumber;
    this.addressCity = model.addressCity;
    this.addressCode = model.addressCode;
    this.email = model.email;
    this.phone = model.phone;
    this.organisationUuid = organisationUuid;
    this.permissions = permissions;
    this.position = position;
    this.instructor = instructor;
    this.instructorNumber = instructorNumber;
  }
}
