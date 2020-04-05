export class Filter {
  name: string;
  value: string;
  columnIndex: number;

  constructor(name, columnIndex) {
    this.name = name;
    this.value = '';
    this.columnIndex = columnIndex;
  }
}
