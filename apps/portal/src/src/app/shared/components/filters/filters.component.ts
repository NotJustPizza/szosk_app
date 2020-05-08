import { Component, OnInit, Input, Output, EventEmitter } from '@angular/core';

const ARROW_DOWN = 'fa-chevron-down',
  ARROW_UP = 'fa-chevron-up';

@Component({
  selector: 'app-filters',
  templateUrl: './filters.component.html',
  styleUrls: ['./filters.component.scss']
})
export class FiltersComponent implements OnInit {
  @Input() filters: any;
  @Input() title: string;
  @Output() notifyFilters: EventEmitter<any> = new EventEmitter();
  public areFiltersCollapsed = false;
  public arrowDirection = ARROW_UP;

  constructor() { }

  ngOnInit() {}

  public filter() {
    this.notifyFilters.emit();
  }

  public collapseFilters() {
    this.areFiltersCollapsed = !this.areFiltersCollapsed;
    this.arrowDirection = this.arrowDirection === ARROW_DOWN
      ? ARROW_UP
      : ARROW_DOWN;
  }
}
