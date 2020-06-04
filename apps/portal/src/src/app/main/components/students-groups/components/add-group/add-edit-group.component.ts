import { Component, OnInit } from '@angular/core';
import { APP_ROUTES } from 'src/app/main/routes-config/routes-config';
import { FormBuilder, Validators } from '@angular/forms';
import { AlertService } from 'src/app/shared/services/alert.service';
import { Router, ActivatedRoute } from '@angular/router';
import { autoCloseOptions } from 'src/app/shared/models/alert/alert-options';
import { StudentsService } from '../../services/students.service';
import { GroupsService } from '../../services/groups.service';
import { AddGroup } from '../../models/add-group';
import { NgSelectStudent } from '../../models/ng-select-student';
import { BaseAddPage } from 'src/app/shared/components/add-page/base-add-page';
import { StudentsGroupModel } from '../../models/students-group-model';
import { Student } from '../../models/student';

@Component({
  selector: 'app-add-edit-group',
  templateUrl: 'add-edit-group.component.html',
  styleUrls: ['add-edit-group.component.scss']
})
export class AddEditGroupComponent extends BaseAddPage implements OnInit {
  public students: NgSelectStudent[];
  public editedGroup: StudentsGroupModel;

  paymentTypes: Array<any> = [
    { name: 'Zaliczka i raty', value: 'prepayments-installments', checked: false },
    { name: 'Tylko raty', value: 'installments', checked: false },
    { name: 'Całość', value: 'whole', checked: false },
  ];

  conductingWays: Array<any> = [
    { name: 'Zdalnie', value: 'remote', checked: false },
    { name: 'Na miejscu', value: 'on-site', checked: false },
  ];

  constructor(
    private formBuilder: FormBuilder,
    private alertService: AlertService,
    private router: Router,
    private groupsService: GroupsService,
    private studentsService: StudentsService,
    private route: ActivatedRoute
  ) { super(); }

  ngOnInit() {
    this.students = this.studentsService.getAll().map(x => new NgSelectStudent(x));
    this.initForm();
    const groupId = +this.route.snapshot.paramMap.get('id');
    if(groupId) {
      this.editedGroup = new StudentsGroupModel(this.groupsService.getById(groupId));
    }
    this.initForm();

    if (this.isEditPage()) {
      this.initCheckboxValues(this.paymentTypes, this.editedGroup.paymentTypes);
      this.initCheckboxValues(this.conductingWays, this.editedGroup.conductingWays);
    }
  }

  private isEditPage() {
    return this.editedGroup;
  }

  private initCheckboxValues(control, editedGroupControlValue) {
    const checkboxes = control.filter((x) =>
    editedGroupControlValue.includes(x.value)
    );
    for (const checkbox of checkboxes) {
      checkbox.checked = true;
    }
  }

  protected initForm() {
    const name = this.editedGroup?.name || '';
    const students = this.editedGroup?.students || [];
    const category = this.editedGroup?.category || '';
    const instructor = this.editedGroup?.instructor || '';
    const availability =
      this.editedGroup?.availability === false ? false : true;
    const conductingWays = this.editedGroup?.conductingWays || [];
    const meetingDates = this.editedGroup?.meetingDates || '';
    const paymentAmount = this.editedGroup?.paymentAmount || '';
    const paymentTypes = this.editedGroup?.paymentTypes || [];

    this.addForm = this.formBuilder.group({
      name: [name, [Validators.required, Validators.minLength(3)]],
      students: [students],
      category: [category, [Validators.required]],
      instructor: [instructor, Validators.required],
      availability: [availability],
      conductingWays: this.formBuilder.array(conductingWays, [Validators.required]),
      meetingDates: [meetingDates, Validators.required],
      paymentAmount: [paymentAmount, Validators.required],
      paymentTypes: this.formBuilder.array(paymentTypes, [Validators.required]),
    });
  }

  public onCheckboxChange(e, control, controlName) {
    control.find((x) => x.value === e.target.value).checked =
      e.target.checked;
    const selectedValues =
    control.filter((x) => x.checked).map(x => x.value) || [];
    this.addForm.setControl(
      controlName,
      this.formBuilder.array(selectedValues, [Validators.required])
    );
  }

  public onSubmit() {
    if (!this.isValidForm()) { return; }
    let result: boolean;
    const students = this.getStudentsToSave();
    const group: AddGroup = {
      name: this.formControls.name.value,
      students: students.map(x => x.id),
      conductingWays: this.formControls.conductingWays.value,
      availability: this.formControls.availability.value,
      category: this.formControls.category.value,
      instructor: this.formControls.instructor.value,
      meetingDates: this.formControls.meetingDates.value,
      paymentAmount: this.formControls.paymentAmount.value,
      paymentTypes: this.formControls.paymentTypes.value,
    };
    this.loading = true;

    if (this.isEditPage()) {
      const editedGroup = {
        id: this.editedGroup.id,
        ...group,
        students: students,
      };
      result = this.groupsService.edit(editedGroup);
    } else {
      result = this.groupsService.add(group);
    }

    if (result) {
      this.alertService.success('Zapisano grupę', autoCloseOptions);
      this.router.navigate(['/' + APP_ROUTES.studentsGroups]);
    } else {
      this.alertService.error('Nie udało się zapisać', autoCloseOptions);
      this.loading = false;
    }
  }

  getStudentsToSave() {
    const students: Student[] = [];
    for(const student of this.formControls.students.value) {
      const firstAndLastName = student.name.split(' ');
      students.push(new Student(student.id, firstAndLastName[0], firstAndLastName[1]));
    }

    return students;
   }
}
