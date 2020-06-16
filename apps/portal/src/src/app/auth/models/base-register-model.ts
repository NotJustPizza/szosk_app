import {LocationModel} from '../../shared/models/users/location-model';

export class BaseRegisterModel {
  id: number;
  password: string;
  name: string;
  surname: string;
  pesel: string;
  location: LocationModel;
  email: string;
  phone: string;
}
