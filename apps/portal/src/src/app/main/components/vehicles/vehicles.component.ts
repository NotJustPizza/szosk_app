import { Component, OnInit } from '@angular/core';
import { TableDataService } from 'src/app/shared/services/table-data.service';
import { Table } from 'src/app/shared/models/table/table';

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
