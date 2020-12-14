import { Component, OnInit } from '@angular/core';
import { APP_ROUTES } from 'src/app/main/routes-config/routes-config';
import { FormBuilder, Validators } from '@angular/forms';
import { AlertService } from 'src/app/shared/services/alert.service';
import { Router, ActivatedRoute } from '@angular/router';
import { autoCloseOptions } from 'src/app/shared/models/alert/alert-options';
import { BaseAddPage } from 'src/app/shared/components/add-page/base-add-page';
import {UsersService} from '../../../../../shared/services/users/users.service';
import {Category} from '../../../../../shared/models/categories/category';
import {LectureGroup} from '../../../../../shared/models/student-groups/lecture-group';
import {StudentsService} from '../../../students/services/students.services';
import {StudentGroupsService} from '../../../../../shared/services/student-groups/student-groups.service';
import {User} from '../../../../../shared/models/users/user-model';
import {CategoriesService} from '../../../../../shared/services/categories/categories.service';
import {DrivesService} from '../../../../../shared/services/drives/drives.service';
import {ApiResponseHandlingService} from "../../../../../shared/services/api-response-handling.service";

@Component({
  selector: 'app-add-edit-group',
  templateUrl: 'add-edit-group.component.html',
  styleUrls: ['add-edit-group.component.scss']
})
export class AddEditGroupComponent extends BaseAddPage implements OnInit {
  public allStudents: User[] = [];
  public categories: Category[] = [];
  private studentUsersSelect;
  public editedGroup: LectureGroup;

  paymentTypes: Array<any> = [
    { name: 'Zaliczka i raty', value: 'prepayments-installments', checked: false },
    { name: 'Tylko raty', value: 'installments', checked: false },
    { name: 'Całość', value: 'whole', checked: false },
  ];

  conductingWays: Array<any> = [
    { name: 'Zdalnie', value: 'remote', checked: false },
    { name: 'Na miejscu', value: 'on-site', checked: false },
  ];

  public responseErrorMessage = '';
  constructor(
    private formBuilder: FormBuilder,
    private alertService: AlertService,
    private router: Router,
    private groupsService: StudentGroupsService,
    private usersService: UsersService,
    private studentsService: StudentsService,
    private categoriesService: CategoriesService,
    private drivesService: DrivesService,
    private apiResponseHandlingService: ApiResponseHandlingService,
    private route: ActivatedRoute
  ) { super(); }

  ngOnInit() {
    this.drivesService.getCategoriesFromActiveOrganisation().subscribe((categories) => {
      this.categories = categories;
    });

     this.studentsService.getStudents().subscribe(students => {
      this.allStudents = students;
      this.studentUsersSelect = students.map((i: any) => { i.fullName = i.name + ' ' + i.surname; return i; });
    });

    const groupId = this.route.snapshot.paramMap.get('id');
    if (groupId) {
      this.groupsService.getLectureGroupById(groupId).subscribe(group => {
        this.editedGroup = group;
        this.populateControls();
      });
    }

    this.initForm();

    if (this.isEditPage()) {
      // this.initCheckboxValues(this.paymentTypes, this.editedGroup.paymentTypes);
      // this.initCheckboxValues(this.conductingWays, this.editedGroup.conductingWays);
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
    const students = this.editedGroup?.studentIds || [];
    const category = this.editedGroup?.categoryId || '';
    // const instructor = this.editedGroup?.instructor || '';
    // const availability = this.editedGroup?.availability === false ? false : true;
    // const conductingWays = this.editedGroup?.conductingWays || [];
    // const meetingDates = this.editedGroup?.meetingDates || '';
    // const paymentAmount = this.editedGroup?.paymentAmount || '';
    // const paymentTypes = this.editedGroup?.paymentTypes || [];

    this.addForm = this.formBuilder.group({
      name: [name, [Validators.required, Validators.minLength(3)]],
      students: [students],
      category: [category, [Validators.required]],
      // instructor: [instructor, Validators.required],
      // availability: [availability],
      // conductingWays: this.formBuilder.array(conductingWays, [Validators.required]),
      // meetingDates: [meetingDates, Validators.required],
      // paymentAmount: [paymentAmount, Validators.required],
      // paymentTypes: this.formBuilder.array(paymentTypes, [Validators.required]),
    });
  }

  private populateControls() {
    this.formControls.name.setValue(this.editedGroup.name);
    this.formControls.students.setValue(this.editedGroup.studentIds);
    this.formControls.category.setValue(this.editedGroup.categoryId);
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
    const group = new LectureGroup(this.editedGroup?.id,
      this.formControls.name.value,
      this.editedGroup?.organisationId,
      this.formControls.category.value,
      this.formControls.students.value,
      true);
    this.loading = true;

    if (this.isEditPage()) {
      this.groupsService.updateLectureGroup(group).subscribe(results => {
        this.alertService.success('Zapisano grupę', autoCloseOptions);
        this.router.navigate(['/' + APP_ROUTES.studentsGroups]);
      }, error => {
        console.log(error);
        this.responseErrorMessage = 'Istnieje grupa o tej nazwie i kategorii';
        this.loading = false;
      });
    } else {
      this.groupsService.createLectureGroupForActiveOrganisation(group).subscribe(results => {
        this.alertService.success('Zapisano grupę', autoCloseOptions);
        this.router.navigate(['/' + APP_ROUTES.studentsGroups]);
      }, error => {
        this.responseErrorMessage = 'Istnieje grupa o tej nazwie i kategorii';
        this.loading = false;
      });
    }
  }

  getStudentsToSave() {
    return this.formControls.students.value;
   }
}
