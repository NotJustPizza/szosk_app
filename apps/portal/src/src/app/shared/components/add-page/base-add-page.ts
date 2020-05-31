import { APP_ROUTES } from "src/app/main/routes-config/routes-config";
import { FormGroup } from "@angular/forms";

export abstract class BaseAddPage {
  public APP_ROUTES = APP_ROUTES;
  public addForm: FormGroup;
  public submit = false;
  public loading = false;

  constructor() {}

  protected abstract initForm();
  public abstract onSubmit();
  public isValidForm() {
    this.submit = true;
    this.addForm.markAllAsTouched();

    if (this.addForm.invalid) {
      return false;
    }
    return true;
  }

  public get formControls() {
    return this.addForm.controls;
  }
}
