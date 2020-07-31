import { Component, OnInit, Input } from '@angular/core';
import { Table } from 'src/app/shared/models/table/table';
import {TableButton} from "../../../models/table/table-button";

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
        const value = row[filteredColumn.columnIndex] instanceof TableButton ? row[filteredColumn.columnIndex].text :
          row[filteredColumn.columnIndex];
        if (!value.toString().toLowerCase().includes(filteredColumn.value.toLowerCase())) {
          passesAllFilters = false;
          break;
        }
      }
      if (passesAllFilters) { newData.push(row); }
    }
    this.data.rows = newData;
  }
}
