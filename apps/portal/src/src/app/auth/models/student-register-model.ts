import { BaseRegisterModel } from './base-register-model';

export class StudentRegisterModel extends BaseRegisterModel {
  organisationUuid: string;
  pkk: string;

  public constructor(model: BaseRegisterModel, organisationUuid, pkk) {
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
    this.pkk = pkk;
  }
}
