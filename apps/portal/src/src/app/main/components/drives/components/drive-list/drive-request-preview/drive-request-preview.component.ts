import { Component, OnInit, Input, EventEmitter, Output } from '@angular/core';
import { NgbActiveModal } from '@ng-bootstrap/ng-bootstrap';
import { AlertService } from 'src/app/shared/services/alert.service';
import { autoCloseOptions } from 'src/app/shared/models/alert/alert-options';
import { Drive } from '../../../models/drive';
import { DrivesRequestingService } from '../../../services/drives-requesting.service';

@Component({
  selector: 'app-preview',
  templateUrl: './drive-request-preview.component.html',
  styleUrls: ['./drive-request-preview.component.scss'],
})
export class DriveRequestPreviewComponent implements OnInit {
  @Input() drive: Drive;
  @Output() result: EventEmitter<any> = new EventEmitter();
  public choosenCategory: string;
  public categories = [];

  constructor(
    public activeModal: NgbActiveModal,
    private alertService: AlertService) {}

  ngOnInit() {
    this.categories = this.drive.instructor.categories;
    this.choosenCategory = this.categories[0];
  }

  public confirm() {
    this.drive.category = this.choosenCategory;
    this.alertService.success('Zarezerwowano termin. Trwa oczekiwanie na akceptację.', autoCloseOptions);
    this.result.emit(this.drive);
    this.activeModal.close();
  }
}
