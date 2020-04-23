import { Component, OnInit, Input } from '@angular/core';
import { Table } from 'src/app/shared/models/table/table';

@Component({
  selector: 'app-table',
  templateUrl: './table.component.html',
  styleUrls: ['./table.component.scss']
})
export class TableComponent implements OnInit {
  @Input() data: Table;
  @Input() title: string;

  constructor() { }

  ngOnInit() {  }
}
