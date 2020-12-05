import { Component, Input, OnInit } from "@angular/core";
import { NgbActiveModal } from "@ng-bootstrap/ng-bootstrap";
import { AuthService } from "src/app/auth/services/auth.service";
import { autoCloseOptions } from "src/app/shared/models/alert/alert-options";
import { AlertService } from "src/app/shared/services/alert.service";
import { Message, MessageConversation } from "../../models/message";
import { MessageService } from "../../services/message-service";

@Component({
  selector: "app-message-conversation",
  templateUrl: "./message-conversation.component.html",
  styleUrls: ["./message-conversation.component.scss"],
})
export class MessageConversationComponent implements OnInit {
  @Input() message: Message;

  to: string;
  subject: string;
  body: string;

  conversations: MessageConversation[];

  constructor(
    public activeModal: NgbActiveModal,
    private alertService: AlertService,
    private readonly messageService: MessageService,
    private authService: AuthService
  ) {}

  ngOnInit() {
    this.conversations = this.messageService.getConversations(this.message.id);
  }

  public send() {
    if (!this.isValid()) {
      return;
    }

    const conversation = new MessageConversation(
      this.message.id,
      this.body,
      this.authService.currentUser.value.username,
      new Date()
    );
    this.messageService.createNewConversation(conversation);
    this.conversations = this.messageService.getConversations(this.message.id);
    this.body = "";
  }

  private isValid() {
    if (!this.body) {
      this.alertService.error("Treść nie może być pusta", autoCloseOptions);
      return false;
    }
    return true;
  }
}
