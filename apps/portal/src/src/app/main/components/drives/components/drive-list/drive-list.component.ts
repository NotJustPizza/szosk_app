import { Component, OnInit } from '@angular/core';
import { TableDataService } from 'src/app/shared/services/table-data.service';
import { Table } from 'src/app/shared/models/table/table';
@Component({
  selector: 'app-drive-list',
  templateUrl: './drive-list.component.html',
  styleUrls: ['./drive-list.component.css'],
})
export class DriveListComponent implements OnInit {
  drivesListTable: Table;

  constructor(private dataService: TableDataService) { }

  ngOnInit() {
    this.dataService.getJSON('static/assets/example-data/drives-list.json').subscribe(response => {
      this.drivesListTable = new Table(response.headers, response.rows, response.filters);
    });
  }
}
