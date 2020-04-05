import { Filter } from './filter';

export class Table {
  headers: string[];
  rows: string[][];
  filters: Filter[];
  cachedRows: string[][];

  constructor(headers: string[], rows: string[][], filtersNames: string[]) {
    this.headers = headers;
    this.rows = rows;
    this.cachedRows = rows;

    this.filters = [];
    for (const filterName of filtersNames) {
      this.filters.push(new Filter(filterName, this.headers.indexOf(filterName)));
    }
  }
}
