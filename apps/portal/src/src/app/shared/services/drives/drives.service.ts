import { Injectable } from '@angular/core';
import { CalendarService } from 'src/app/shared/services/calendar-service';
import { UsersService } from '../users/users.service';
import {RequestsService} from '../requests/requests.service';
import {PlatformLocation} from '@angular/common';
import {Category} from '../../models/categories/category';
import {Drive} from '../../models/drives/drive';

@Injectable({
  providedIn: 'root',
})

export class DrivesService {
  private backendUrl: string;
  private minDriveDuration = 0.5; // hours
  private maxDriveDuration = 3.0; // hours

  constructor(
    private usersService: UsersService,
    private requestsService: RequestsService,
    private calendarService: CalendarService,
    private location: PlatformLocation) {
     this.backendUrl = (this.location as any).location.origin;
  }

  public getCategoriesFromActiveOrganisation() {
    const organisationId = this.usersService.getActiveOrganisation();
    const url = `${this.backendUrl}/api/v1/categories?organisation=${organisationId}`;
    return this.requestsService.getRequest(url);
  }

  public getCategoriesFromResponse(response) {
    const categories: Category[] = [];
    for (const category of response) {
      categories.push(new Category(
        category.uuid,
        category.name
      ));
    }
    return categories;
  }

  public getCategoriesNamesByIds(ids: string[], categories: Category[]) {
    const names: string[] = [];
    for (const id of ids) {
      const  category = categories.find(x => x.id === id);
      names.push(category.name);
    }
    return names.join(', ');
  }

  public getInstructors() {
    return this.usersService.getUsersFromActiveOrganisationWithFilters('has_instructor_profile=true');
  }

  public getInstructorProfiles() {
    return this.usersService.getUserProfilesFromActiveOrganisation('instructors');
  }

  public getInstructorDrivesFromActiveOrganisation(instructorId: string) {
    const organisationId = this.usersService.getActiveOrganisation();
    const url = `${this.backendUrl}/api/v1/drives?organisation=${organisationId}&instructor=${instructorId}`;
    return this.requestsService.getRequestAuthenticated(url);
  }

  public getDrivesFromResponse(response) {
    const drives: Drive[] = [];
    for (const drive of response) {
      drives.push(new Drive(
        drive.uuid,
        drive.organisation,
        drive.instructor,
        drive.student,
        drive.vehicle,
        drive.trailers,
        drive.category,
        new Date(drive.start_date),
        new Date(drive.end_date),
        drive.is_approved,
        drive.is_finalized
      ));
    }
    return drives;
  }

  public getDrivesAsCalendarEvents(drives: Drive[]) {
    return this.calendarService.drivesToEvents(drives);
  }

  public getSingleDrivePossibleDurations() {
    const durations = [];
    for (let i = this.minDriveDuration; i <= this.maxDriveDuration; i += this.minDriveDuration) {
      durations.push(i);
    }
    return durations;
  }

  public createDriveForActiveOrganisation(drive: Drive) {
    const organisationId = this.usersService.getActiveOrganisation();
    const url = `${this.backendUrl}/api/v1/drives/`;
    const body = {
      organisation: organisationId,
      instructor: drive.instructorId,
      student: drive.studentId,
      vehicle: drive.vehicleId,
      trailers: drive.trailersIds,
      category: drive.categoryId,
      start_date: drive.startDate,
      end_date: drive.endDate,
      is_approved: drive.isApproved,
      is_finalized: drive.isFinalized
    };
    return this.requestsService.postRequestAuthenticated(url, body);
  }
}
