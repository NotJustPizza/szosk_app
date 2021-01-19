export class Message {
  id: number;
  title: string;
  to: string;
  createdBy: string;
  createDate: Date;
  conversations: MessageConversation[];

  constructor(title, createdBy, to, createDate) {
    this.title = title;
    this.createDate = createDate;
    this.createdBy = createdBy;
    this.to = to;
  }
}

export class MessageConversation {
  id: number;
  messageId: number;
  content: string;
  createdBy: string;
  createDate: Date;

  constructor(messageId, content, createdBy, createdDate) {
    this.messageId = messageId;
    this.content = content;
    this.createdBy = createdBy;
    this.createDate = createdDate;
  }
}
