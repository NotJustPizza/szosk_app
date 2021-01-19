import { Component, OnInit } from "@angular/core";
import { Router } from "@angular/router";
import { NgbModal } from "@ng-bootstrap/ng-bootstrap";
import { User } from "src/app/auth/models/user";
import { AuthService } from "src/app/auth/services/auth.service";
import { ExtendedTable } from "src/app/shared/models/table/extended-table";
import { Table } from "src/app/shared/models/table/table";
import { TableButton } from "src/app/shared/models/table/table-button";
import {
  ANY_ROLE_PERMISSIONS,
  APP_ROUTES,
} from "../../routes-config/routes-config";
import { CreateNewMessageComponent } from "./components/create-new-message/create-new-message.component";
import { MessageConversationComponent } from "./components/message-conversation/message-conversation.component";
import { MessageService } from "./services/message-service";

@Component({
  selector: "app-messages",
  templateUrl: "./messages.component.html",
  styleUrls: ["./messages.component.scss"],
})
export class MessagesComponent implements OnInit {
  public messagesTable: Table;
  public APP_ROUTES = APP_ROUTES;
  public ANY_ROLE_PERMISSION = ANY_ROLE_PERMISSIONS;
  private currentUser: User;

  constructor(
    private messageService: MessageService,
    private router: Router,
    private authService: AuthService,
    private modalService: NgbModal
  ) {}

  ngOnInit() {
    this.currentUser = this.authService.currentUser.value;
    this.initTable();
  }

  initTable() {
    const messages = this.messageService.getMessages();
    const headers: string[] = ["Tytuł", "Wysłane przez", "Akcje"];
    const filters: string[] = ["Tytuł", "Wysłane przez"];
    const rows: string[][] = [];
    type NewType = TableButton;

    const elementButtons: NewType[][] = [];
    let rowIndex = 0;

    for (const message of messages) {
      rows.push([]);
      elementButtons.push([]);
      rows[rowIndex].push(message.title);
      rows[rowIndex].push(message.createdBy);

      elementButtons[rowIndex].push(
        new TableButton(
          "button",
          message,
          "Otwórz",
          this.showConversationModal.bind(this),
          ANY_ROLE_PERMISSIONS
        )
      );

      rowIndex = rowIndex + 1;
    }

    this.messagesTable = new ExtendedTable(
      headers,
      rows,
      filters,
      elementButtons
    );
  }

  private showConversationModal(message) {
    const modalRef = this.modalService.open(MessageConversationComponent);
    modalRef.componentInstance.message = message;
  }

  public openSendModal(e) {
    e.stopPropagation();
    e.preventDefault();
    const modalRef = this.modalService.open(CreateNewMessageComponent);
    modalRef.result.then(() => {
      this.initTable();
    });
  }
}
