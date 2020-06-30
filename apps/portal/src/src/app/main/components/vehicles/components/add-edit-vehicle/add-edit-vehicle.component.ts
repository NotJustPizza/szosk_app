import { Component, OnInit } from '@angular/core';
import { FormBuilder, Validators } from '@angular/forms';
import { Router, ActivatedRoute } from '@angular/router';
import {Vehicle} from '../../models/vehicle';
import {AlertService} from '../../../../../shared/services/alert.service';
import {VehicleService} from '../../services/vehicle.service';
import {BaseAddPage} from '../../../../../shared/components/add-page/base-add-page';
import {autoCloseOptions} from '../../../../../shared/models/alert/alert-options';

@Component({
  selector: 'app-add-edit-vehicle',
  templateUrl: './add-edit-vehicle.component.html',
  styleUrls: ['./add-edit-vehicle.component.css']
})
export class AddEditVehicleComponent extends BaseAddPage implements  OnInit {

  private editedVehicle: Vehicle;

  constructor(
    private formBuilder: FormBuilder,
    private alertService: AlertService,
    private router: Router,
    private route: ActivatedRoute,
    private vehicleService: VehicleService
  ) { super(); }

  ngOnInit() {
    const vehicleId = +this.route.snapshot.paramMap.get('id');
    if(vehicleId) {
      this.editedVehicle = this.vehicleService.getById(vehicleId);
    }
    this.initForm();
  }

  private isEditPage() {
    return this.editedVehicle;
  }

  public selectState(state: String) {
    this.formControls.state.setValue(state);
  }

  protected initForm() {
    const model = this.editedVehicle?.model || '';
    const productionDate = this.editedVehicle?.productionDate || '';
    const registrationNumber = this.editedVehicle?.registrationNumber || '';
    const vin = this.editedVehicle?.vin || '';

    this.addForm = this.formBuilder.group({
      model: [model, [Validators.required, Validators.minLength(3)]],
      productionDate: [productionDate, [Validators.required]],
      registrationNumber: [registrationNumber, [Validators.required]],
      vin: [vin, Validators.required],
    });
  }

  public onSubmit() {
    if (!this.isValidForm()) { return; }
    let result: boolean;
    const vehicle: Vehicle = {
      id: 0,
      model: this.formControls.model.value,
      productionDate: this.formControls.productionDate.value,
      registrationNumber: this.formControls.registrationNumber.value,
      vin: this.formControls.vin.value,
    };
    this.loading = true;

    if (this.isEditPage()) {
      vehicle.id = this.editedVehicle.id;
      result = this.vehicleService.edit(vehicle);
    } else {
      result = this.vehicleService.add(vehicle);
    }

    if (result) {
      this.alertService.success('Zapisano pojazd', autoCloseOptions);
      this.router.navigate(['/' + this.APP_ROUTES.vehicles]);
    } else {
      this.alertService.error('Nie udało się zapisać', autoCloseOptions);
      this.loading = false;
    }
  }
}
