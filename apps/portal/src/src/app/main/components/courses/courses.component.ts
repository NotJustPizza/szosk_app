import { Component, OnInit } from '@angular/core';
import { Course } from './models/course';
import { CoursesService } from './services/courses.service';
import { NgbModal } from '@ng-bootstrap/ng-bootstrap';
import { PreviewComponent } from './components/preview/preview.component';
import { AuthService } from 'src/app/auth/services/auth.service';
import { User } from 'src/app/auth/models/user';
import { AlertService } from 'src/app/shared/services/alert.service';
import { autoCloseOptions } from 'src/app/shared/models/alert/alert-options';
import { APP_ROUTES, STAFF_PERMISSIONS } from '../../routes-config/routes-config';

@Component({
  selector: 'app-courses',
  templateUrl: './courses.component.html',
  styleUrls: ['./courses.component.scss']
})
export class CoursesComponent implements OnInit {
  public courses: Course[];
  public coursesCopy: Course[];
  public currentUser: User;
  public staffPermissions = STAFF_PERMISSIONS;
  public APP_ROUTES = APP_ROUTES;
  public filters = [{ name: 'Instruktor', value: ''}];

  constructor(
    private coursesService: CoursesService,
    private modalService: NgbModal,
    private authService: AuthService,
    private alertService: AlertService) { }

  ngOnInit() {
    this.courses = this.coursesService.getCourses();
    this.coursesCopy = [...this.courses];
    this.currentUser = this.authService.getCurrentUser();
  }

  openModal(course: Course) {
    const modalRef = this.modalService.open(PreviewComponent);
    modalRef.componentInstance.course = course;
  }

  public deleteCourse(id: number) {
    this.coursesService.deleteCourse(id);
    this.alertService.success('Usunięto kurs', autoCloseOptions);
    this.courses = this.courses.filter(x => x.id !== id);
    this.coursesCopy = this.coursesCopy.filter(x => x.id !== id);
  }

  public filter() {
    const instructorFilterValue = this.filters.find(x => x.name === 'Instruktor').value;
    let result = this.coursesCopy;
    if (instructorFilterValue) {
      result = result.filter(x => x.instructor.toLowerCase().includes(instructorFilterValue.toLowerCase()));
    }
    this.courses = result;
  }
}
