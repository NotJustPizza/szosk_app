import { Component, OnInit, Input, Output, EventEmitter } from '@angular/core';
import { Table } from 'src/app/shared/models/table/table';

const ARROW_DOWN = 'fa-chevron-down',
  ARROW_UP = 'fa-chevron-up';

@Component({
  selector: 'app-table-title',
  templateUrl: './table-title.component.html',
  styleUrls: ['./table-title.component.scss']
})
export class TableTitleComponent implements OnInit {
  public areFiltersCollapsed = false;
  public arrowDirection = ARROW_UP;
  @Input() data: Table;
  @Input() title: string;

  constructor() { }

  ngOnInit() { }

  public collapseFilters() {
    this.areFiltersCollapsed = !this.areFiltersCollapsed;
    this.arrowDirection = this.arrowDirection === ARROW_DOWN
      ? ARROW_UP
      : ARROW_DOWN;
  }
}
