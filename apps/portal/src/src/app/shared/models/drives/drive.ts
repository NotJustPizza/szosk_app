import {Location} from '../users/location';

export class Drive {
  id: string;
  organisationId: string;
  instructorId: string;
  studentId: string;
  vehicleId: string;
  trailersIds: string[];
  categoryId: string;
  startDate: Date;
  endDate: Date;
  startLocation: Location;
  endLocation: Location;
  isApproved: boolean;
  isFinalized: boolean;

  constructor(id: string, organisationId: string, instructorId: string, studentId: string, vehicleId: string,
              trailersIds: string[], categoryId: string, startDate: Date, endDate: Date, startLocation: Location,
              endLocation: Location, isApproved: boolean, isFinalized: boolean) {
    this.id = id;
    this.organisationId = organisationId;
    this.instructorId = instructorId;
    this.studentId = studentId;
    this.vehicleId = vehicleId;
    this.trailersIds = trailersIds;
    this.categoryId = categoryId;
    this.startDate = startDate;
    this.endDate = endDate;
    this.startLocation = startLocation;
    this.endLocation = endLocation;
    this.isApproved = isApproved;
    this.isFinalized = isFinalized;
  }
}
