import { Component, OnInit } from '@angular/core';
import { Table } from 'src/app/models/table/table';
import { TableDataService } from 'src/app/sevices/table/table-data.service';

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
