export class StripePaymentResult {
  id: string;
  cardId: string;
  type: string;
  billingId: string;

  public constructor(id: string, cardId: string, type: string, billingId: string) {
    this.id = id;
    this.cardId = cardId;
    this.type = type;
    this.billingId = billingId;
  }
}
