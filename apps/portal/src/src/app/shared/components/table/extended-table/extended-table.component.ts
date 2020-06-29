import { Component, OnInit, Input } from '@angular/core';
import { ExtendedTable } from 'src/app/shared/models/table/extended-table';
import {TableButton} from '../../../models/table/table-button';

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

  isButton(val) {
    return val instanceof TableButton;
  }
}
