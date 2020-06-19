import { Injectable } from '@angular/core';
import { WorkingHours } from 'src/app/main/components/drives/models/working-hours';
import { Drive } from 'src/app/main/components/drives/models/drive';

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
    return { workingHours: workingHoursCalendar, minTime: maxTime, maxTime: minTime };
  }

  public workingHoursAsString(workingHours: WorkingHours[]) {
    const dayNames: string[] = ['Niedz.', 'Pon.' , 'Wt.', 'Śr.', 'Czw.', 'Pt.', 'Sob.'];
    let workingDays = '';
    for (const day of workingHours) {
      workingDays = workingDays.concat(dayNames[day.day], ' ', day.startTime, ' - ', day.endTime, ' ');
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
    const dayNumber = date.getDay();
    return workingHours.some(x => x.day === dayNumber);
  }

  public getDateDayStartTime(date, workingHours: WorkingHours[]) {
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

  public driveToEvent(drive: Drive) {
    const eventTitle = drive.isAccepted ? 'Termin zarezerwowany' : 'Termin oczekujący';
    const eventColor = drive.isAccepted ? '#ff8484' : '#c5ff68';
    return {id: drive.id, title: eventTitle,
      start: drive.startDate, end: drive.endDate, color: eventColor};
  }

  public drivesToEvents(drives: Drive[]) {
    return drives.map(x => this.driveToEvent(x));
  }

  public areFormWorkingHoursCorrect(prefix, nondefaultHours: boolean, controls) {
    if (nondefaultHours) {
      for (const day of controls[`${prefix}WorkingDays`].value) {
        const time1 = controls[`${prefix}WorkingHoursFrom${day}`].value;
        const time2 = controls[`${prefix}WorkingHoursTo${day}`].value;
        if (!this.areTimesFollowing(time1, time2)) {
          return false;
        }
      }
    } else {
      const time1 = controls[`${prefix}WorkingHoursFrom`].value;
      const time2 = controls[`${prefix}WorkingHoursTo`].value;
      return this.areTimesFollowing(time1, time2);
    }
    return true;
  }

  public getFormWorkingHours(prefix, nondefaultHours: boolean, controls) {
    const workingHours: WorkingHours[] = [];
    if (nondefaultHours) {
      for (const day of controls[`${prefix}WorkingDays`].value) {
        const from = controls[`${prefix}WorkingHoursFrom${day}`].value;
        const to = controls[`${prefix}WorkingHoursTo${day}`].value;
        workingHours.push(new WorkingHours(day, from, to));
      }
    } else {
      for (let i = 1; i < 6; i++) {
        const from = controls[`${prefix}WorkingHoursFrom`].value;
        const to = controls[`${prefix}WorkingHoursTo`].value;
        workingHours.push(new WorkingHours(i, from, to));
      }
    }
    return workingHours;
  }
}
