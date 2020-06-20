import { Component, OnInit } from '@angular/core';
import { APP_ROUTES, STAFF_PERMISSIONS } from 'src/app/main/routes-config/routes-config';
import { FormBuilder, Validators } from '@angular/forms';
import { AlertService } from 'src/app/shared/services/alert.service';
import { Router, ActivatedRoute } from '@angular/router';
import { BaseAddPage } from 'src/app/shared/components/add-page/base-add-page';
import { Student } from '../../models/student';
import {StudentRegisterModel} from "../../../../../auth/models/student-register-model";
import {UsersService} from "../../../../../shared/services/users/users.service";
import {ValidatePesel} from "../../../../../shared/components/validation/validators/pesel-validator";
import {ValidateAddressCode} from "../../../../../shared/components/validation/validators/addresscode-validator";
import {ValidateEmail} from "../../../../../shared/components/validation/validators/email-validator";
import {ValidatePhone} from "../../../../../shared/components/validation/validators/phone-validator";
import {BaseRegisterModel} from "../../../../../auth/models/base-register-model";
import {LocationModel} from "../../../../../shared/models/users/location-model";

@Component({
  selector: 'app-add-edit-student',
  templateUrl: 'add-edit-student.component.html',
  styleUrls: ['add-edit-student.component.scss']
})
export class AddEditStudentComponent extends BaseAddPage implements OnInit {
  private editedStudent: StudentRegisterModel;
  public loading = false;
  public submit = false;
  public invalidCredentials = false;
  public APP_ROUTES = APP_ROUTES;
  public STAFF_PERMISSIONS = STAFF_PERMISSIONS;
  voivodeships = this.usersService.getVoivodeships();
  public responseErrorMessage = '';
  constructor(
    private formBuilder: FormBuilder,
    private alertService: AlertService,
    private usersService: UsersService,
    private router: Router,
    private route: ActivatedRoute
  ) { super(); }

  ngOnInit() {

    this.initForm();
    const studentId = +this.route.snapshot.paramMap.get('id');
    if (studentId) {
      this.editedStudent = null;
    }
    this.initForm();

  }

  private isEditPage() {
    return this.editedStudent;
  }


  protected initForm() {
    const name = this.editedStudent?.name || '';
    const surname = this.editedStudent?.surname || '';
    const pesel = this.editedStudent?.pesel || '';
    const addressVoivodeship = this.editedStudent?.location.voivodeship || '';
    const addressStreet = this.editedStudent?.location.street || '';
    const addressNumber = this.editedStudent?.location.number || '';
    const addressCity = this.editedStudent?.location.city || '';
    const addressCode = this.editedStudent?.location.code || '';
    const email = this.editedStudent?.email || '';
    const phone = this.editedStudent?.phone || '';
    const pkk = this.editedStudent?.pkk || '';

    this.addForm = this.formBuilder.group({
      name: [name, [Validators.required, Validators.minLength(2)], ],
      surname: [surname, [Validators.required, Validators.minLength(2)]],
      pesel: [pesel, [Validators.required, ValidatePesel]],
      addressVoivodeship: [addressVoivodeship, Validators.required],
      addressStreet: [addressStreet, [Validators.required, Validators.minLength(2)]],
      addressNumber: [addressNumber, Validators.required],
      addressCity: [addressCity, [Validators.required, Validators.minLength(2)]],
      addressCode: [addressCode, [Validators.required, ValidateAddressCode]],
      email: [email, [Validators.required, ValidateEmail]],
      phone: [phone, [Validators.required, ValidatePhone]],
      pkk: [pkk, [Validators.required, ValidatePhone]],
    });
  }



  public onSubmit() {
    this.submit = true;
    this.addForm.markAllAsTouched();

    if (this.addForm.invalid) {
      return;
    }

    this.loading = true;
    this.invalidCredentials = false;

    // To do - model without password
    const user: BaseRegisterModel = {
      id: 0,
      password: this.formControls.password.value,
      name: this.formControls.name.value,
      surname: this.formControls.surname.value,
      pesel: this.formControls.pesel.value,
      location: new LocationModel(this.formControls.addressVoivodeship.value,
        this.formControls.addressStreet.value,
        this.formControls.addressNumber.value,
        this.formControls.addressCity.value,
        this.formControls.addressCode.value),
      email: this.formControls.email.value,
      phone: this.formControls.phone.value,
    };

    // To do
  }
}
