import { Component, OnInit } from '@angular/core';
import { Table } from 'src/app/models/table/table';
import { TableDataService } from 'src/app/sevices/table/table-data.service';

@Component({
  selector: 'app-vehicles',
  templateUrl: './vehicles.component.html',
  styleUrls: ['./vehicles.component.scss']
})
export class VehiclesComponent implements OnInit {
  vehiclesTable: Table;

  constructor(private dataService: TableDataService) { }

  ngOnInit() {
    this.dataService.getJSON('static/assets/example-data/vehicles.json').subscribe(response => {
      this.vehiclesTable = new Table(response.headers, response.rows, response.filters);
    });
  }
}
