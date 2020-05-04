import { Component, OnInit } from '@angular/core';
import { Course } from './models/course';
import { CoursesService } from './services/courses.service';
import { NgbModal } from '@ng-bootstrap/ng-bootstrap';
import { PreviewComponent } from './components/preview/preview.component';
import { AuthService } from 'src/app/auth/services/auth.service';
import { User, STAFF_PERMISSIONS } from 'src/app/auth/models/user';
import { APP_ROUTES } from 'src/app/config';
import { Router } from '@angular/router';
import { AlertService } from 'src/app/shared/services/alert.service';
import { autoCloseOptions } from 'src/app/shared/models/alert/alert-options';

@Component({
  selector: 'app-courses',
  templateUrl: './courses.component.html',
  styleUrls: ['./courses.component.scss']
})
export class CoursesComponent implements OnInit {
  public courses: Course[];
  public currentUser: User;
  public staffPermissions = STAFF_PERMISSIONS;
  public APP_ROUTES = APP_ROUTES;

  constructor(
    private coursesService: CoursesService,
    private modalService: NgbModal,
    private authService: AuthService,
    private router: Router,
    private alertService: AlertService) { }

  ngOnInit() {
    this.courses = this.coursesService.getCourses();
    this.currentUser = this.authService.getCurrentUser();
  }

  openModal(course: Course) {
    const modalRef = this.modalService.open(PreviewComponent);
    modalRef.componentInstance.course = course;
  }

  public deleteCourse(id: number) {
    this.coursesService.deleteCourse(id);
    this.alertService.success("Usunięto kurs", autoCloseOptions);
    this.courses = this.courses.filter(x => x.id !== id);
  }
}
