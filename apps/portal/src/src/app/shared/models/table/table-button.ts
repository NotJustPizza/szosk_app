import { Roles } from "../../../auth/models/user";

export class TableButton {
  id: string;
  value;
  text: string;
  permissions: Roles[];

  onClick: (value, event) => void;

  constructor(id: string, value, text: string, onClick: (value, event) => void, permissions?: Roles[]) {
    this.id = id;
    this.value = value;
    this.text = text;
    this.permissions = permissions;
    this.onClick = onClick;
  }

  onClickButton(event) {
    this.onClick(this.value, event);
  }
}
