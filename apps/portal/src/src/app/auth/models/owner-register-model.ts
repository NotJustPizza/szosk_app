import { BaseRegisterModel } from './base-register-model';

export class OwnerRegisterModel extends BaseRegisterModel {
  organisation: {
    name: string,
    default_billing: number
  };
}
