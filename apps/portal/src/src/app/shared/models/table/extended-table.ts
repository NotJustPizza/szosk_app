import { Filter } from './filter';
import { TableButton } from './table-button';

export class ExtendedTable {
  headers: string[];
  rows: any[][];
  filters: Filter[];
  cachedRows: string[][];
  additionalButtons: TableButton[][];

  constructor(headers: string[], rows: any[][], filtersNames: string[], additionalButtons: TableButton[][]) {
    this.headers = headers;
    this.rows = rows;
    this.cachedRows = rows;
    this.additionalButtons = additionalButtons;

    this.filters = [];
    for (const filterName of filtersNames) {
      this.filters.push(new Filter(filterName, this.headers.indexOf(filterName)));
    }
  }
}
