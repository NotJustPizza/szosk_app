import { Component, OnInit } from '@angular/core';
import { TableDataService } from 'src/app/shared/services/table-data.service';
import { Table } from 'src/app/shared/models/table/table';

@Component({
  selector: 'app-students',
  templateUrl: './students.component.html',
  styleUrls: ['./students.component.scss']
})
export class StudentsComponent implements OnInit {
  studentsTable: Table;

  constructor(private dataService: TableDataService) { }

  ngOnInit() {
    this.dataService.getJSON('static/assets/example-data/students.json').subscribe(response => {
       this.studentsTable = new Table(response.headers, response.rows, response.filters);
    });
  }
}
