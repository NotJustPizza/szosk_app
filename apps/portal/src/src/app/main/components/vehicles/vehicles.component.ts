import { Component, OnInit } from '@angular/core';
import { TableDataService } from 'src/app/shared/services/table-data.service';
import { Table } from 'src/app/shared/models/table/table';
import { APP_ROUTES, STAFF_PERMISSIONS } from '../../routes-config/routes-config';
import { User } from '../../../auth/models/user';
import { Router } from '@angular/router';
import { AuthService } from '../../../auth/services/auth.service';
import { VehicleService } from './services/vehicle.service';
import { TableButton } from 'src/app/shared/models/table/table-button';
import { ExtendedTable } from 'src/app/shared/models/table/extended-table';


@Component({
  selector: 'app-vehicles',
  templateUrl: './vehicles.component.html',
  styleUrls: ['./vehicles.component.scss']
})
export class VehiclesComponent implements OnInit {
  public vehiclesTable: Table;
  public APP_ROUTES = APP_ROUTES;
  public STAFF_PERMISSIONS = STAFF_PERMISSIONS;
  private currentUser: User;

  constructor(private vehicleService: VehicleService, private router: Router, private authService: AuthService) { }

  ngOnInit() {
    this.currentUser = this.authService.currentUser.value;
    this.initTable();
  }

  initTable() {
    const vehicles = this.vehicleService.getVehicles();
    const headers: string[] = [
      'Model',
      'Rocznik',
      'Nr rejestracyjny',
      'VIN',
      'Akcje'
    ];
    const filters: string[] = [
      'Model',
      'Rocznik',
      'Nr rejestracyjny',
      'VIN'
    ];
    const rows: string[][] = [];
    type NewType = TableButton;

    const elementButtons: NewType[][] = [];
    let rowIndex = 0;

    for (const vehicle of vehicles) {
      rows.push([]);
      elementButtons.push([]);
      rows[rowIndex].push(vehicle.model);
      rows[rowIndex].push(vehicle.productionDate.toString());
      rows[rowIndex].push(vehicle.registrationNumber);
      rows[rowIndex].push(vehicle.vin);

      elementButtons[rowIndex].push(new TableButton('edit', vehicle.id, '', this.editVehicle.bind(this), STAFF_PERMISSIONS));
      elementButtons[rowIndex].push(new TableButton('delete', vehicle.id, '', this.deleteVehicle.bind(this), STAFF_PERMISSIONS));

      rowIndex = rowIndex + 1;
    }

    this.vehiclesTable = new ExtendedTable(headers, rows, filters, elementButtons);
  }

  private editVehicle(vehicleId, event) {
    this.router.navigate([`/${APP_ROUTES.editVehicle}/${vehicleId}`]);
  }

  private deleteVehicle(vehicleId) {
    this.vehicleService.delete(vehicleId);
    this.initTable();
  }
}
