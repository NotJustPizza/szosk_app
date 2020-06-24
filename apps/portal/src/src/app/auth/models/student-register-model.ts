import { BaseRegisterModel } from './base-register-model';
import {LocationModel} from '../../shared/models/users/location-model';

export class StudentRegisterModel extends BaseRegisterModel {
  organisationUuid: string;
  location: LocationModel;
  pkk: string;

  public constructor(model: BaseRegisterModel, organisationUuid, pkk, location) {
    super();
    this.id = model.id;
    this.password = model.password;
    this.name = model.name;
    this.surname = model.surname;
    this.pesel = model.pesel;
    this.location = location;
    this.email = model.email;
    this.phone = model.phone;
    this.organisationUuid = organisationUuid;
    this.pkk = pkk;
  }
}
