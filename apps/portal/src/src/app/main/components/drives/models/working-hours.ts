export class WorkingHours {
  day: number;
  startTime: string;
  endTime: string;

  constructor(day: number, startTime: string, endTime: string) {
    this.day = day;
    this.startTime = startTime;
    this.endTime = endTime;
  }
}
