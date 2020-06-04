import { BaseRegisterModel } from './base-register-model';
import { Time } from '@angular/common';

export class OwnerRegisterModel extends BaseRegisterModel {
  organisation: {
    name: string,
    defaultBilling: number,
    addressVoivodeship: string;
    addressStreet: string;
    addressNumber: string;
    addressCity: string;
    addressCode: string;
    email: string;
    phone: string;
    nip: string;
    workingHoursFrom: Time;
    workingHoursTo: Time;
  };

  public constructor(model: BaseRegisterModel, organisationName, defaultBilling,
    organisationAddressVoivodeship, organisationAddressStreet, organisationAddressNumber,
    organisationAddressCity, organisationAddressCode, organisationEmail, organisationPhone,
    organisationNip, organisationWorkingHoursFrom, organisationWorkingHoursTo) {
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
    this.organisation = {
      name: organisationName,
      defaultBilling: defaultBilling,
      addressVoivodeship: organisationAddressVoivodeship,
      addressStreet: organisationAddressStreet,
      addressNumber: organisationAddressNumber,
      addressCity: organisationAddressCity,
      addressCode: organisationAddressCode,
      email: organisationEmail,
      phone: organisationPhone,
      nip: organisationNip,
      workingHoursFrom: organisationWorkingHoursFrom,
      workingHoursTo: organisationWorkingHoursTo
    };
  }
}
