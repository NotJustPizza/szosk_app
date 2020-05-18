import { Injectable } from '@angular/core';
import { Employee } from '../models/employee';

@Injectable({
  providedIn: 'root'
})

export class EmployeeService {

  public getEmployee(id: number) {
    // to do
    return new Employee('', '', '', '', '', '', '', '', '', '', '', '', '', '', '');
  }
}
