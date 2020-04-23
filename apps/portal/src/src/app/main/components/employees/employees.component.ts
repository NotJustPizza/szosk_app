import { Component, OnInit } from '@angular/core';
import { TableDataService } from 'src/app/shared/services/table-data.service';
import { Table } from 'src/app/shared/models/table/table';

@Component({
  selector: 'app-employees',
  templateUrl: './employees.component.html',
  styleUrls: ['./employees.component.scss']
})
export class EmployeesComponent implements OnInit {
  employeesTable: Table;

  constructor(private dataService: TableDataService) { }

  ngOnInit() {
    this.dataService.getJSON('static/assets/example-data/employees.json').subscribe(response => {
      this.employeesTable = new Table(response.headers, response.rows, response.filters);
    });
  }
}
