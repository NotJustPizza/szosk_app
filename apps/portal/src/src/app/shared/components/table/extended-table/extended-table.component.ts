import { Component, OnInit, Input } from '@angular/core';
import { ExtendedTable } from 'src/app/shared/models/table/extended-table';
import { AuthService } from '../../../../auth/services/auth.service';
import { User } from '../../../../auth/models/user';
import {TableButton} from "../../../models/table/table-button";

@Component({
  selector: 'app-extended-table',
  templateUrl: './extended-table.component.html',
  styleUrls: ['./extended-table.component.scss']
})
export class ExtendedTableComponent implements OnInit {
  @Input() data: ExtendedTable;
  @Input() title: string;
  public currentUser: User;

  constructor(private authService: AuthService) { }

  ngOnInit() {
    this.currentUser = this.authService.currentUser.value;
   }

  isButton(val) {
    return val instanceof TableButton;
  }
}
