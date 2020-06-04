import { Injectable } from '@angular/core';
import { WorkingHours } from 'src/app/main/components/drives/models/working-hours';
import { Drive } from 'src/app/main/components/drives/models/drive';

@Injectable({ providedIn: 'root' })
export class CalendarService {
  constructor() {}

  timeToSeconds(time: string) {
    const timeSplitted = time.split(':');
    const timeHours = parseInt(timeSplitted[0]);
    const timeMinutes = parseInt(timeSplitted[1]);
    const seconds = timeHours * 3600 + timeMinutes * 60;
    return seconds;
  }

  hoursToCalendarFormat(workingHours: WorkingHours[]) {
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

  workingHoursAsString(workingHours: WorkingHours[]) {
    const dayNames: string[] = ['Niedz.', 'Pon.' , 'Wt.', 'Śr.', 'Czw.', 'Pt.', 'Sob.'];
    let workingDays = '';
    for (const day of workingHours) {
      workingDays = workingDays.concat(dayNames[day.day], ' ', day.startTime, ' - ', day.endTime, ' ');
    }
    return workingDays;
  }

  canAddEvent(newEvent, events) {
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

  getCalendarOptionsForHours(calendarOptions, workingHours: WorkingHours[]) {
    const calendarHours = this.hoursToCalendarFormat(workingHours);
    calendarOptions.businessHours = calendarHours.workingHours;
    calendarOptions.minTime = calendarHours.minTime;
    calendarOptions.maxTime = calendarHours.maxTime;
    return calendarOptions;
  }

  isDateDayWorkingDay(date, workingHours: WorkingHours[]) {
    const dayNumber = date.getDay();
    return workingHours.some(x => x.day === dayNumber);
  }

  getDateDayStartTime(date, workingHours: WorkingHours[]) {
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

  getDateDayEndTime(date, workingHours: WorkingHours[]) {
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

  isDateWithinWorkingHours(date: Date, workingHours: WorkingHours[]) {
    if (this.isDateDayWorkingDay(date, workingHours)) {
      const dayNumber = date.getDay();
      const days = workingHours.filter(x => x.day === dayNumber);
      const dateTime = date.toLocaleTimeString();
      const dateTimeSeconds = this.timeToSeconds(dateTime);
      for (const day of days) {
        if (dateTimeSeconds < this.timeToSeconds(day.startTime) || dateTimeSeconds > this.timeToSeconds(day.endTime)) {
          return false;
        }
      }
    } else {
      return false;
    }
    return true;
  }

  driveToEvent(drive: Drive) {
    const eventTitle = drive.isAccepted ? 'Termin zarezerwowany' : 'Termin oczekujący';
    const eventColor = drive.isAccepted ? '#ff8484' : '#c5ff68';
    return {id: drive.id, title: eventTitle,
      start: drive.startDate, end: drive.endDate, color: eventColor};
  }

  drivesToEvents(drives: Drive[]) {
    const events = [];
    for (const drive of drives) {
      events.push(this.driveToEvent(drive));
    }
    return events;
  }
}
