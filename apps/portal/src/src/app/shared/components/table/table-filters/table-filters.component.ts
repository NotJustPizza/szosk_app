import { Component, OnInit, Input, Output, EventEmitter } from '@angular/core';
import { Table } from 'src/app/shared/models/table/table';

@Component({
  selector: 'app-table-filters',
  templateUrl: './table-filters.component.html',
  styleUrls: ['./table-filters.component.scss']
})
export class TableFiltersComponent implements OnInit {
  @Input() data: Table;

  constructor() { }

  ngOnInit() { }

  public filter() {
    const newData = [];
    const filteredColumns = this.data.filters.filter(x => x.value);

    if (!filteredColumns.length) {
      this.data.rows = this.data.cachedRows;
      return;
    }

    let passesAllFilters;
    for (const row of this.data.cachedRows) {
      passesAllFilters = true;
      for (const filteredColumn of filteredColumns) {
        if (!row[filteredColumn.columnIndex].toLowerCase().includes(filteredColumn.value.toLowerCase())) {
          passesAllFilters = false;
          break;
        }
      }
      if (passesAllFilters) { newData.push(row); }
    }
    this.data.rows = newData;
  }
}
