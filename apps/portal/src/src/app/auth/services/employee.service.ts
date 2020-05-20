import { Injectable } from '@angular/core';
import { EmployeeRegisterModel } from 'src/app/auth/models/employee-register-model';

@Injectable({
  providedIn: 'root'
})

export class EmployeeService {

  public getEmployee(id: number) {
    // to do
    return new EmployeeRegisterModel();
  }
}
