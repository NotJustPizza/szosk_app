import { Injectable } from "@angular/core";
import { Message, MessageConversation } from "../models/message";

@Injectable({
  providedIn: "root",
})
export class MessageService {
  constructor() {}

  private conversations: MessageConversation[] = [
    {
      id: 1,
      content: "Co tam słychać?",
      createDate: new Date("2020-11-10"),
      createdBy: "84486037540",
      messageId: 1,
    },
  ];
  private messages: Message[] = [
    {
      id: 1,
      title: "Co tam?",
      createdBy: "84486037540",
      createDate: new Date("2020-11-10"),
      to: "Kamil Sowiński",
      conversations: [],
    },
  ];

  public getMessages() {
    return this.messages;
  }

  public getConversations(messageId) {
    return this.conversations.filter(x => x.messageId == messageId);
  }

  public createNewMessage(message: Message) {
    message.id = this.messages.length + 1;
    this.messages.push(message);
    return message;
  }

  public createNewConversation(conversation) {
    conversation.id = this.conversations.length + 1;

    this.conversations.push(conversation);
  }
}
