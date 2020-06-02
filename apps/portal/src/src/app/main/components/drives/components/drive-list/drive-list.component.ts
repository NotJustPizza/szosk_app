import { Component, OnInit, ViewChild } from '@angular/core';
import { TableDataService } from 'src/app/shared/services/table-data.service';
import { Table } from 'src/app/shared/models/table/table';
import interactionPlugin from '@fullcalendar/interaction';
import timeGridPlugin from '@fullcalendar/timegrid';

@Component({
  selector: 'app-drive-list',
  templateUrl: './drive-list.component.html',
  styleUrls: ['./drive-list.component.css'],
})
export class DriveListComponent implements OnInit {
  drivesListTable: Table;
  calendarOptions;
  calendarEvents;

  constructor(private dataService: TableDataService) {}

  ngOnInit() {
    this.dataService.getJSON('static/assets/example-data/drives-list.json').subscribe(response => {
      this.drivesListTable = new Table(response.headers, response.rows, response.filters);
    });
    this.calendarOptions = {
      plugins: [timeGridPlugin, interactionPlugin],
      eventClick: this.eventClick.bind(this),
      dateClick: this.dateClick.bind(this),
      titleFormat: { year: 'numeric', month: 'long', day: '2-digit' },
      editable: true,
      selectable: false,
      minTime: '6:00',
      maxTime: '24:00',
      slotDuration: '1:00:00',
      locale: 'pl',
      header: {
        left: 'prev',
        center: 'title',
        right: 'next'
      },
      events: this.calendarEvents
    };
  }


  eventClick(info) {
    console.log('clicked ' + info.event.title);
    console.log('clicked ' + info.event.start);
    console.log('clicked ' + info.event.end);
  }

  dateClick(info) {
    console.log('day ' + new Date(info.dateStr));
  }

}
