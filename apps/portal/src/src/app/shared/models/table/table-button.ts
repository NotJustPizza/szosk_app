export class TableButton {
  id: string;
  value;
  text: string;
  onClick: (value, event) => void;

  constructor(id: string, value, text: string, onClick: (value, event) => void) {
    this.id = id;
    this.value = value;
    this.text = text;
    this.onClick = onClick;
  }

  onClickButton(event) {
    this.onClick(this.value, event);
  }
}
