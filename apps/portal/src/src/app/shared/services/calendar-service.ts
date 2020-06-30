import { Injectable } from '@angular/core';
import { WorkingHours } from '../models/users/working-hours';
import {Drive} from "../models/drives/drive";

@Injectable({ providedIn: 'root' })
export class CalendarService {
  constructor() {}

  public getPossibleDays() {
    return [
      { id: '1', name: 'Poniedziałek' },
      { id: '2', name: 'Wtorek' },
      { id: '3', name: 'Środa' },
      { id: '4', name: 'Czwartek' },
      { id: '5', name: 'Piątek' },
      { id: '6', name: 'Sobota' },
      { id: '0', name: 'Niedziela' }
    ];
  }

  public getDayName(id) {
    return this.getPossibleDays().find(day => day.id === id).name;
  }

  public timeToSeconds(time: string) {
    const timeSplitted = time.split(':');
    const timeHours = parseInt(timeSplitted[0], 10);
    const timeMinutes = parseInt(timeSplitted[1], 10);
    const seconds = timeHours * 3600 + timeMinutes * 60;
    return seconds;
  }

  public localDateToISOString(date: Date) {
    const timezone = date.getTimezoneOffset() * 60 * 1000;
    const tLocal = new Date(date.getTime() - (timezone > 0 ? -timezone : timezone));
    return tLocal.toISOString().slice(0, 19);
  }

  public ISOtoLocalDate(date: string) {
    return new Date(date);
  }

  public areTimesFollowing(time1, time2) {
    const time1Splitted = time1.split(':');
    const time2Splitted = time2.split(':');
    if (time1Splitted.length < 2 || time2Splitted.length < 2) {
      return false;
    }
    return this.timeToSeconds(time1) < this.timeToSeconds(time2);
  }

  public hoursToCalendarFormat(workingHours: WorkingHours[]) {
    const workingHoursCalendar = [];
    let minTime = '00:00';
    let maxTime = '24:00';
    let minTimeSeconds = this.timeToSeconds(minTime);
    let maxTimeSeconds = this.timeToSeconds(maxTime);
    for (const day of workingHours) {
      workingHoursCalendar.push({ daysOfWeek: [day.day], startTime: day.startTime, endTime: day.endTime});
      const startTimeSeconds = this.timeToSeconds(day.startTime);
      const endTimeSeconds = this.timeToSeconds(day.endTime);
      minTimeSeconds = this.timeToSeconds(minTime);
      maxTimeSeconds = this.timeToSeconds(maxTime);
      if (startTimeSeconds < maxTimeSeconds) {
        maxTime = day.startTime;
      }
      if (endTimeSeconds > minTimeSeconds) {
        minTime = day.endTime;
      }
    }
    if (workingHoursCalendar.length === 0) {
      return { workingHours: workingHoursCalendar, minTime: minTime, maxTime: maxTime };
    }
    return { workingHours: workingHoursCalendar, minTime: maxTime, maxTime: minTime };
  }

  public workingHoursAsString(workingHours: WorkingHours[]) {
    const dayNames: string[] = ['Niedz.', 'Pon.' , 'Wt.', 'Śr.', 'Czw.', 'Pt.', 'Sob.'];
    let workingDays = '';
    for (const day of workingHours) {
      workingDays = workingDays.concat(dayNames[day.day], ' ', day.startTime.slice(0, 5), ' - ', day.endTime.slice(0, 5), ' ');
    }
    if (workingDays.length === 0) {
      return 'Dowolne';
    }
    return workingDays;
  }

  public canAddEvent(newEvent, events) {
    const newStart = newEvent.start.getTime();
    const newEnd = newEvent.end.getTime();
    for (const event of events) {
      const eventStart = event.start.getTime();
      const eventEnd = event.end.getTime();
      if (eventStart < newStart && eventEnd > newStart && eventEnd < newEnd) { return false; }
      if (eventStart > newStart && eventStart < newEnd && eventEnd > newEnd) { return false; }
      if (eventStart >= newStart && eventEnd <= newEnd) { return false; }
      if (eventStart <= newStart && eventEnd >= newEnd) { return false; }
    }
    return true;
  }

  public getCalendarOptionsForHours(calendarOptions, workingHours: WorkingHours[]) {
    const calendarHours = this.hoursToCalendarFormat(workingHours);
    calendarOptions.businessHours = calendarHours.workingHours;
    calendarOptions.minTime = calendarHours.minTime;
    calendarOptions.maxTime = calendarHours.maxTime;
    return calendarOptions;
  }

  public isDateDayWorkingDay(date, workingHours: WorkingHours[]) {
    if (workingHours.length === 0) {
      return true;
    }
    const dayNumber = date.getDay();
    return workingHours.some(x => x.day === dayNumber);
  }

  public getDateDayStartTime(date, workingHours: WorkingHours[]) {
    if (workingHours.length === 0) {
      return '00:00';
    }
    if (this.isDateDayWorkingDay(date, workingHours)) {
      const dayNumber = date.getDay();
      const days = workingHours.filter(x => x.day === dayNumber);
      let startTime = days[0].startTime;
      for (const day of days) {
        if (this.timeToSeconds(day.startTime) < this.timeToSeconds(startTime)) {
          startTime = day.startTime;
        }
      }
      return startTime;
    }
      return '-1';
  }

  public getDateDayEndTime(date, workingHours: WorkingHours[]) {
    if (workingHours.length === 0) {
      return '24:00';
    }
    if (this.isDateDayWorkingDay(date, workingHours)) {
      const dayNumber = date.getDay();
      const days = workingHours.filter(x => x.day === dayNumber);
      let endTime = days[0].endTime;
      for (const day of days) {
        if (this.timeToSeconds(day.endTime) > this.timeToSeconds(endTime)) {
          endTime = day.endTime;
        }
      }
      return endTime;
    }
      return '-1';
  }

  public isDateWithinWorkingHours(date: Date, workingHours: WorkingHours[]) {
    if (workingHours.length === 0) {
      return true;
    }
    if (!this.isDateDayWorkingDay(date, workingHours)) {
      return false;
    }
    const dayNumber = date.getDay();
    const days = workingHours.filter(x => x.day === dayNumber);
    const dateTime = date.toLocaleTimeString();
    const dateTimeSeconds = this.timeToSeconds(dateTime);
    if (days.find(x => x.day === dayNumber &&
      (dateTimeSeconds < this.timeToSeconds(x.startTime) || (dateTimeSeconds > this.timeToSeconds(x.endTime))))) {
      return false;
    }
    return true;
  }

  public workingHoursToAPIFormat(workingHours: WorkingHours[]) {
    const workingHoursAPIFormat = [];
    for (const workingDay of workingHours) {
      workingHoursAPIFormat.push({day: workingDay.day, start_time: workingDay.startTime, end_time: workingDay.endTime});
    }
    return workingHoursAPIFormat;
  }

  public workingHoursFromAPIFormat(workingHoursAPIFormat) {
    const workingHours: WorkingHours[] = [];
    if (workingHoursAPIFormat) {
      for (const workingDay of workingHoursAPIFormat) {
        workingHours.push(new WorkingHours(workingDay.day, workingDay.start_time, workingDay.end_time));
      }
    }
    return workingHours;
  }

  public driveToEvent(drive: Drive) {
    let eventTitle = 'Termin';
    let eventColor = '#ff8484';
    if (drive.isFinalized) {
      eventTitle = '[Zrealizowane] Termin zarezerwowany';
      eventColor = '#c5ff68';
    } else {
      eventTitle = drive.isApproved ? 'Termin zarezerwowany' : 'Termin oczekujący';
      eventColor = drive.isApproved ? '#ff8484' : '#fff700';
    }
    return {id: drive.id, title: eventTitle,
      start: drive.startDate, end: drive.endDate, color: eventColor};
  }

  public drivesToEvents(drives) {
    return drives.map(x => this.driveToEvent(x));
  }
}
