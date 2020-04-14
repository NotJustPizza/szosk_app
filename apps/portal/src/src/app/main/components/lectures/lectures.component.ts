import { Component, OnInit } from '@angular/core';
import { TableDataService } from 'src/app/shared/services/table-data.service';
import { Table } from 'src/app/shared/models/table/table';

@Component({
  selector: 'app-lectures',
  templateUrl: './lectures.component.html',
  styleUrls: ['./lectures.component.scss']
})
export class LecturesComponent implements OnInit {
  lecturesTable: Table;

  constructor(private dataService: TableDataService) { }

  ngOnInit() {
    this.dataService.getJSON('static/assets/example-data/lectures.json').subscribe(response => {
      this.lecturesTable = new Table(response.headers, response.rows, response.filters);
    });
  }
}
