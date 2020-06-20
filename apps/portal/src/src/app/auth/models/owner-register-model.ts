import { BaseRegisterModel } from './base-register-model';
import {LocationModel} from '../../shared/models/users/location-model';
import {WorkingHours} from '../../shared/models/users/working-hours';

export class OwnerRegisterModel extends BaseRegisterModel {
  workingHours: WorkingHours[];
  organisation: {
    name: string,
    defaultBilling: number,
    location: LocationModel,
    email: string;
    phone: string;
    nip: string;
    categories: string[];
    workingHours: WorkingHours[];
  };

  public constructor(model: BaseRegisterModel, organisationName, defaultBilling,
    organisationAddressVoivodeship, organisationAddressStreet, organisationAddressNumber,
    organisationAddressCity, organisationAddressCode, organisationEmail, organisationPhone,
    organisationNip, organisationCategories, organisationWorkingHours, ownerWorkingHours) {
    super();
    this.id = model.id;
    this.password = model.password;
    this.name = model.name;
    this.surname = model.surname;
    this.pesel = model.pesel;
    this.location = model.location;
    this.email = model.email;
    this.phone = model.phone;
    this.workingHours = ownerWorkingHours;
    this.organisation = {
      name: organisationName,
      defaultBilling: defaultBilling,
      location: new LocationModel(organisationAddressVoivodeship, organisationAddressStreet, organisationAddressNumber,
                organisationAddressCity, organisationAddressCode),
      email: organisationEmail,
      phone: organisationPhone,
      nip: organisationNip,
      categories: organisationCategories,
      workingHours: organisationWorkingHours
    };
  }
}
