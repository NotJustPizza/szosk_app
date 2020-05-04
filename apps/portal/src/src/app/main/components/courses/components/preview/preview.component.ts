import { Component, OnInit, Input } from '@angular/core';
import { Course } from '../../models/course';
import { NgbActiveModal } from '@ng-bootstrap/ng-bootstrap';
import { AlertService } from 'src/app/shared/services/alert.service';
import { autoCloseOptions } from 'src/app/shared/models/alert/alert-options';

@Component({
  selector: 'app-preview',
  templateUrl: './preview.component.html',
  styleUrls: ['./preview.component.scss'],
})
export class PreviewComponent implements OnInit {
  @Input() course: Course;
  public choosenPaymentType: string;

  constructor(public activeModal: NgbActiveModal, private alertService: AlertService) {}

  ngOnInit() {
    debugger;
    this.choosenPaymentType = this.course.paymentTypes[0];
  }

  public buy() {
    this.course.isAlreadyBought = true;
    this.alertService.success('Kupiono', autoCloseOptions);
    this.activeModal.close();
  }
}
