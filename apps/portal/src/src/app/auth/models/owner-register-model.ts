import { BaseRegisterModel } from './base-register-model';

export class OwnerRegisterModel extends BaseRegisterModel {
  organisation: {
    name: string,
    default_billing: number
  };

  public constructor(model: BaseRegisterModel, organisationName, defaultBilling) {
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
    this.organisation.name = organisationName;
    this.organisation.default_billing = defaultBilling;
  }
}
