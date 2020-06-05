import { Component, OnInit, Input } from '@angular/core';
import { ExtendedTable } from 'src/app/shared/models/table/extended-table';

@Component({
  selector: 'app-extended-table',
  templateUrl: './extended-table.component.html',
  styleUrls: ['./extended-table.component.scss']
})
export class ExtendedTableComponent implements OnInit {
  @Input() data: ExtendedTable;
  @Input() title: string;

  constructor() { }

  ngOnInit() {  }
}
