export class TableButton {
  id: string;
  value;
  onClick: (value, event) => void;

  constructor(id: string, value, onClick: (value, event) => void) {
    this.id = id;
    this.value = value;
    this.onClick = onClick;
  }

  onClickButton(event) {
    this.onClick(this.value, event);
  }
}
