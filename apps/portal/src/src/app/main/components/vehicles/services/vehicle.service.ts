import { Injectable } from '@angular/core';
import { Vehicle } from '../models/vehicle';

@Injectable({
  providedIn: 'root'
})export class VehicleService {

  constructor() { }

  private vehicles: Vehicle[] =
  [
    {
      id: 1,
      model: "Ford Mondeo",
      productionDate: 2008,
      registrationNumber: "PP 8412A",
      vin: "1J8FT47W57D346317"
    },
    {
      id: 2,
      model: "Opel Astra",
      productionDate: 2012,
      registrationNumber: "PZL 32LA2",
      vin: "19UUA662X4A005654"
    },
    {
      id: 3,
      model: "Ford Focus",
      productionDate: 2015,
      registrationNumber: "PO WF63D",
      vin: "19UUA662X4A005654"
    },
  ];

  public getVehicles() {
    return this.vehicles;
  }

  public getById(id: number) {
    return this.vehicles.find(x => x.id);
  }

  public add(vehicle: Vehicle) {
    vehicle.id = this.vehicles.length + 1;
    this.vehicles.push(vehicle);
    return true;
  }

  public edit(vehicle: Vehicle) {
    let editedVehicle = this.vehicles.find(x => x.id == vehicle.id);
    editedVehicle.model = vehicle.model;
    editedVehicle.productionDate = vehicle.productionDate;
    editedVehicle.registrationNumber = vehicle.registrationNumber;
    editedVehicle.vin = vehicle.vin;
    return true;
  }

  public delete(id: number) {
    this.vehicles = this.vehicles.filter(x => x.id != id);
  }
}
