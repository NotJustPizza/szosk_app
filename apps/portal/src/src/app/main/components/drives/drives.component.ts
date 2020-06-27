import { Component, OnInit } from '@angular/core';
import {DrivesService} from '../../../shared/services/drives/drives.service';
import {tap} from 'rxjs/operators';
import {TableButton} from '../../../shared/models/table/table-button';
import {ExtendedTable} from '../../../shared/models/table/extended-table';
import {Drive} from '../../../shared/models/drives/drive';
import {Category} from '../../../shared/models/categories/category';
import {User} from '../../../shared/models/users/user-model';
import {UsersService} from '../../../shared/services/users/users.service';
import {Router} from "@angular/router";
import {APP_ROUTES} from "../../routes-config/routes-config";

@Component({
  selector: 'app-drives',
  templateUrl: './drives.component.html',
  styleUrls: ['./drives.component.scss']
})
export class DrivesComponent implements OnInit {
  drivesTable: ExtendedTable;
  private drives: Drive[];
  categories: Category[] = [];
  studentUsers: User[] = [];
  instructorUsers: User[] = [];
  private componentsToLoad = 2;
  private componentsLoaded = 0;

  constructor(private drivesService: DrivesService,
              private usersService: UsersService, private router: Router) { }

  ngOnInit() {
    this.initDrives().subscribe((drivesResponse) => {
      const drives = this.drivesService.getDrivesFromResponse(drivesResponse);
      this.drives = drives;
      for (const drive of this.drives) {
        if (!this.studentUsers.some(user => user.id === drive.studentId)) {
          this.initStudentById(drive.studentId).subscribe(userResponse => {
            const user = this.usersService.getUserFromResponse(userResponse);
            this.studentUsers.push(user);
            this.onLoaded();
          });
        }
        if (!this.instructorUsers.some(user => user.id === drive.instructorId)) {
          this.initInstructorById(drive.instructorId).subscribe(userResponse => {
            const user = this.usersService.getUserFromResponse(userResponse);
            this.instructorUsers.push(user);
            this.onLoaded();
          });
        }
      }
      this.onLoaded();
    });
    this.initCategories();
  }

  initStudentById(studentId) {
    this.componentsToLoad += 1;
    return this.usersService.getUserByUserId(studentId).pipe(tap(data => {}));
  }

  initInstructorById(instructorId) {
    this.componentsToLoad += 1;
    return this.usersService.getUserByUserId(instructorId).pipe(tap(data => {}));
  }

  initDrives() {
    return this.drivesService.getDrivesFromActiveOrganisation().pipe(tap(data => {}));
  }

  initCategories() {
    this.drivesService.getCategoriesFromActiveOrganisation().subscribe((categories) => {
      this.categories = this.drivesService.getCategoriesFromResponse(categories);
      this.onLoaded();
    });
  }

  initTable() {
    const headers: string[] = [
      'Instruktor',
      'Kursant',
      'Kategoria',
      'Data rozpoczęcia',
      'Data zakończenia',
      'Zatwierdzona',
      'Akcje'
    ];
    const filters: string[] = [
      'Instruktor',
      'Kursant',
      'Kategoria',
      'Zatwierdzona'
    ];
    const rows: string[][] = [];
    const elementButtons: TableButton[][] = [];
    let rowIndex = 0;
    for (const drive of this.drives) {
      const instructor = this.instructorUsers.find(x => x.id === drive.instructorId);
      const student = this.studentUsers.find(x => x.id === drive.studentId);
      rows.push([]);
      elementButtons.push([]);
      rows[rowIndex].push(instructor.name + ' ' + instructor.surname);
      rows[rowIndex].push(student.name + ' ' + student.surname);
      rows[rowIndex].push(this.drivesService.getCategoryName(drive.categoryId, this.categories).name);
      rows[rowIndex].push(drive.startDate.toLocaleString());
      rows[rowIndex].push(drive.endDate.toLocaleString());
      rows[rowIndex].push(drive.isApproved ? 'Tak' : 'Nie');
      elementButtons[rowIndex].push(new TableButton('edit', drive.id, '', this.driveEdit.bind(this)));
      rowIndex = rowIndex + 1;
    }
    this.drivesTable = new ExtendedTable(headers, rows, filters, elementButtons);
  }

  private driveEdit(driveId) {
    this.router.navigate(['/' + APP_ROUTES.editDrive + `/${driveId}`]);
  }
  private onLoaded() {
    this.componentsLoaded += 1;
    if (this.componentsLoaded === this.componentsToLoad) {
      this.initTable();
    }
  }
}
