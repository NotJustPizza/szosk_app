import { BaseRegisterModel } from './base-register-model';

export class EmployeeRegisterModel extends BaseRegisterModel {
  organisationUuid: string;
  permissions: string[];
  position: string;
  instructor: boolean;
  instructorNumber: string;
}
