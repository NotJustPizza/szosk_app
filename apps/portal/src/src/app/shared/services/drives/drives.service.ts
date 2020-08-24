import { Injectable } from '@angular/core';
import { CalendarService } from 'src/app/shared/services/calendar-service';
import { UsersService } from '../users/users.service';
import {RequestsService} from '../requests/requests.service';
import {PlatformLocation} from '@angular/common';
import {Category} from '../../models/categories/category';
import {Drive} from '../../models/drives/drive';
import {LectureGroup} from '../../models/drives/lecture.group';
import {Employee} from '../../models/users/employee';
import {WorkingHours} from '../../models/users/working-hours';
import {UserOrganisation} from '../../models/users/user-organisation-model';
import {map} from "rxjs/operators";
import {forkJoin} from "rxjs";

@Injectable({
  providedIn: 'root',
})

export class DrivesService {
  private backendUrl: string;
  // TODO
  // public minDriveDuration = 0.5; // hours
  // public maxDriveDuration = 3.0; // hours
  public minDriveDuration = 1.0; // hours
  public maxDriveDuration = 3.0; // hours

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
    return this.requestsService.getRequest(url).pipe(
        map((response) => {
   const categories: Category[] = [];
    for (const category of response) {
      categories.push(new Category(
        category.uuid,
        category.name
      ));
    }
    return categories;
        })
      );
  }

  public getCategoryName(categoryId: string, categories: Category[]) {
    return categories.find(x => x.id === categoryId);
  }

  public getCategoriesNamesByIds(ids: string[], categories: Category[]) {
    const names: string[] = [];
    for (const id of ids) {
      const category = this.getCategoryName(id, categories);
      names.push(category.name);
    }
    return names.join(', ');
  }

  public getInstructors() {
    return this.usersService.getUsersFromActiveOrganisationWithFilters('has_instructor_profile=true');
  }

  public getInstructorsUserOrganisations() {
    return this.usersService.getUserOrganisationsFromActiveOrganisation();
  }

  public getStudentCategoriesFromGroups(lectureGroups: LectureGroup[]) {
      const studentCategories = [];
      for (const group of lectureGroups) {
        studentCategories.push(group.categoryId);
      }
      return studentCategories;
  }

  public getInstructorsWithCategories(instructors: Employee[], categories: string[]) {
    return instructors
      .filter(instructor => instructor.instructorProfile.categories
      .some(category => categories.includes(category)));
  }

  public getInstructorProfiles() {
    return this.usersService.getUserProfilesFromActiveOrganisation('instructors');
  }

  public getDriveById(driveId: string) {
    const url = `${this.backendUrl}/api/v1/drives/${driveId}/`;
    return this.requestsService.getRequestAuthenticated(url);
  }

  public getDrivesFromActiveOrganisation() {
    const organisationId = this.usersService.getActiveOrganisation();
    const url = `${this.backendUrl}/api/v1/drives?organisation=${organisationId}`;
    return this.requestsService.getRequestAuthenticated(url).pipe(
      map((drivesResponse) => {
        return this.getDrivesFromResponse(drivesResponse);
      })
    );
  }

  public getInstructorDrivesFromActiveOrganisation(instructorId: string) {
    const organisationId = this.usersService.getActiveOrganisation();
    const url = `${this.backendUrl}/api/v1/drives?organisation=${organisationId}&instructor=${instructorId}`;
    return this.requestsService.getRequestAuthenticated(url).pipe(
      map((drivesResponse) => {
        return this.getDrivesFromResponse(drivesResponse);
      })
    );
  }

  public getStudentDrivesFromActiveOrganisation(studentId: string) {
    const organisationId = this.usersService.getActiveOrganisation();
    const url = `${this.backendUrl}/api/v1/drives?organisation=${organisationId}&student=${studentId}`;
    return this.requestsService.getRequestAuthenticated(url).pipe(
      map((drivesResponse) => {
        return this.getDrivesFromResponse(drivesResponse);
      })
    );
  }

  public getEarliestDrivesForEachDriveCategory(drives: Drive[]) {
    const currentDate = new Date();
    const filteredDrives = drives.filter(d => !d.isFinalized && d.isApproved && d.startDate >= currentDate);
    let categories: Category[];
    const categoriesEarliestDrives = new Map<string, Drive>();
    if (filteredDrives) {
      forkJoin([
        this.getCategoriesFromActiveOrganisation(),
        ]
      ).subscribe(([categoriesData]) => {
        categories = categoriesData;
        for (const drive of filteredDrives) {
          const category = categories.find(c => c.id === drive.categoryId).name;
          if (!categoriesEarliestDrives.has(category)) {
            categoriesEarliestDrives.set(category, drive);
          } else {
            const setDrive = categoriesEarliestDrives.get(category);
            if (setDrive.startDate > drive.startDate) {
              categoriesEarliestDrives.set(category, drive);
            }
          }
      }
      });
    }
    return categoriesEarliestDrives;
  }

  public updateDrive(updatedDrive: Drive) {
    const url = `${this.backendUrl}/api/v1/drives/${updatedDrive.id}/`;
    const body = {
      organisation: updatedDrive.organisationId,
      instructor: updatedDrive.instructorId,
      student: updatedDrive.studentId,
      // TODO
      // vehicle: updatedDrive.vehicleId,
      trailers: updatedDrive.trailersIds,
      category: updatedDrive.categoryId,
      start_date: updatedDrive.startDate,
      end_date: updatedDrive.endDate,
      is_approved: updatedDrive.isApproved,
      is_finalized: updatedDrive.isFinalized
    };
    return this.requestsService.putRequestAuthenticated(url, body);
  }

  public approveDrive(drive: Drive) {
    const updatedDrive = { ...drive };
    updatedDrive.isApproved = true;
    return this.updateDrive(updatedDrive);
  }

  public unapproveDrive(drive: Drive) {
    const updatedDrive = { ...drive };
    updatedDrive.isApproved = false;
    return this.updateDrive(updatedDrive);
  }

  public finalizeDrive(drive: Drive) {
    const updatedDrive = { ...drive };
    updatedDrive.isFinalized = true;
    return this.updateDrive(updatedDrive);
  }

  public unfinalizeDrive(drive: Drive) {
    const updatedDrive = { ...drive };
    updatedDrive.isFinalized = false;
    return this.updateDrive(updatedDrive);
  }

  public getDrivesFromResponse(response) {
    const drives: Drive[] = [];
    for (const drive of response) {
      drives.push(this.getDriveFromResponse(drive));
    }
    return drives;
  }

  public getDriveFromResponse(response) {
    return new Drive(
        response.uuid,
        response.organisation,
        response.instructor,
        response.student,
        response.vehicle,
        response.trailers,
        response.category,
        new Date(response.start_date),
        new Date(response.end_date),
        // TODO
        null,
        null,
        response.is_approved,
        response.is_finalized
    );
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

  public getSingleDrivePossibleDurationForUserOrganisation(userOrganisation: UserOrganisation) {
    const durations = [];
    const remainingUserHours = userOrganisation.driveHoursLimit - userOrganisation.driveHours;
    for (const duration of this.getSingleDrivePossibleDurations()) {
      if (duration <= remainingUserHours) {
        durations.push(duration);
      } else {
        break;
      }
    }
    return durations;
  }

  public createDriveModelMinDurationInstanceForActiveOrganisation(instructorId: string,
         studentUserOrganisation: UserOrganisation, startDate: Date) {
    const durations = this.getSingleDrivePossibleDurationForUserOrganisation(studentUserOrganisation);
    if (durations.length === 0) {
      return null;
    }
    const organisationId = this.usersService.getActiveOrganisation();
    const endDate = new Date(startDate);
    endDate.setMinutes(endDate.getMinutes() + this.minDriveDuration * 60);
    return new Drive(
        null,
        organisationId,
        instructorId,
        studentUserOrganisation.userId,
        null,
        [],
        null,
        startDate,
        endDate,
        // TODO
        null,
        null,
        false,
        false
      );
  }

  public canCreateDriveEvent(drive: Drive, driveEvents, instructorWorkingHours: WorkingHours[]) {
    const event = this.calendarService.driveToEvent(drive);
    return this.calendarService.canAddEvent(event, driveEvents) &&
      this.calendarService.isDateWithinWorkingHours(drive.startDate, instructorWorkingHours) &&
      this.calendarService.isDateWithinWorkingHours(drive.endDate, instructorWorkingHours);
  }

  public createDriveForActiveOrganisation(drive: Drive) {
    const organisationId = this.usersService.getActiveOrganisation();
    const url = `${this.backendUrl}/api/v1/drives/`;
    const body = {
      organisation: organisationId,
      instructor: drive.instructorId,
      student: drive.studentId,
      category: drive.categoryId,
      start_date: drive.startDate,
      end_date: drive.endDate,
      is_approved: drive.isApproved,
      is_finalized: drive.isFinalized
    };
    return this.requestsService.postRequestAuthenticated(url, body);
  }

  public getActiveUserLectureGroupsFromActiveOrganisation() {
    const organisationId = this.usersService.getActiveOrganisation();
    const userId = this.usersService.getActiveUser().value.id;
    const url = `${this.backendUrl}/api/v1/lecture-groups?organisation=${organisationId}&student=${userId}`;
    return this.requestsService.getRequestAuthenticated(url);
  }

  public getLectureGroupsFromResponse(response) {
    const lectureGroups: LectureGroup[] = [];
    for (const lectureGroup of response) {
      lectureGroups.push(new LectureGroup(
        lectureGroup.uuid,
        lectureGroup.name,
        lectureGroup.organisation,
        lectureGroup.category,
        lectureGroup.students,
        lectureGroup.is_active,
      ));
    }
    return lectureGroups;
  }

  public getInstructorPossibleCategories(instructor: Employee, categories: string[]) {
    const possibleCategories = [];
    for (const category of categories) {
      if (instructor.instructorProfile.categories.includes(category)) {
        possibleCategories.push(category);
      }
    }
    return possibleCategories;
  }
}
