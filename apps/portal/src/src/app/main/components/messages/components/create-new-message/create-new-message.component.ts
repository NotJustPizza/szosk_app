import { Component, Input, OnInit } from "@angular/core";
import { NgbActiveModal } from "@ng-bootstrap/ng-bootstrap";
import { AuthService } from "src/app/auth/services/auth.service";
import { autoCloseOptions } from "src/app/shared/models/alert/alert-options";
import { AlertService } from "src/app/shared/services/alert.service";
import { Message, MessageConversation } from "../../models/message";
import { MessageService } from "../../services/message-service";

@Component({
  selector: "app-create-new-message",
  templateUrl: "./create-new-message.component.html",
  styleUrls: ["./create-new-message.component.scss"],
})
export class CreateNewMessageComponent implements OnInit {
  public possibleRecipients = [
    {
      id: 1,
      name: "Kamil Springer",
    },
    {
      id: 2,
      name: "Kamil Sowiński",
    },
  ];
  to: string;
  subject: string;
  body: string;

  constructor(
    public activeModal: NgbActiveModal,
    private alertService: AlertService,
    private readonly messageService: MessageService,
    private authService: AuthService
  ) {}

  ngOnInit() {}

  public send() {
    if (!this.isValid()) {
      return;
    }

    const message = new Message(
      this.subject,
      this.authService.currentUser.value.username,
      this.to,
      new Date()
    );
    const savedMessage = this.messageService.createNewMessage(message);

    const conversation = new MessageConversation(
      savedMessage.id,
      this.body,
      this.authService.currentUser.value.username,
      new Date()
    );
    this.messageService.createNewConversation(conversation);
    this.alertService.success("Wysłano", autoCloseOptions);
    this.activeModal.close();
  }

  private isValid() {
    let message;

    if (!this.to) {
      message = "Temat nie może być pusty";
    } else if (!this.subject) {
      message = "Pole Do nie może być puste";
    } else if (!this.body) {
      message = "Treść nie może być pusta";
    }

    if (message) {
      this.alertService.error(message, autoCloseOptions);
      return false;
    }
    return true;
  }
}
