import { BaseRegisterModel } from './base-register-model';
import { Time } from '@angular/common';
import {LocationModel} from '../../shared/models/users/location-model';

export class OwnerRegisterModel extends BaseRegisterModel {
  organisation: {
    name: string,
    defaultBilling: number,
    location: LocationModel,
    email: string;
    phone: string;
    nip: string;
    workingHoursFrom: Time;
    workingHoursTo: Time;
    categories: string[];
  };

  public constructor(model: BaseRegisterModel, organisationName, defaultBilling,
    organisationAddressVoivodeship, organisationAddressStreet, organisationAddressNumber,
    organisationAddressCity, organisationAddressCode, organisationEmail, organisationPhone,
    organisationNip, organisationWorkingHoursFrom, organisationWorkingHoursTo, categories) {
    super();
    this.id = model.id;
    this.password = model.password;
    this.name = model.name;
    this.surname = model.surname;
    this.pesel = model.pesel;
    this.location = model.location;
    this.email = model.email;
    this.phone = model.phone;
    this.organisation = {
      name: organisationName,
      defaultBilling: defaultBilling,
      location: new LocationModel(organisationAddressVoivodeship, organisationAddressStreet, organisationAddressNumber,
                organisationAddressCity, organisationAddressCode),
      email: organisationEmail,
      phone: organisationPhone,
      nip: organisationNip,
      workingHoursFrom: organisationWorkingHoursFrom,
      workingHoursTo: organisationWorkingHoursTo,
      categories: categories
    };
  }
}
