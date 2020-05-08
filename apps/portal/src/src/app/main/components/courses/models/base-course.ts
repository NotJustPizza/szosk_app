export class BaseCourse {
  category: string;
  instructor: string;
  availability: boolean;
  conductingWays: string[];
  meetingDates: string;
  paymentTypes: string[];
  paymentAmount: number;
}

export enum PAYMENT_TYPES {
  'prepayments-installments' = 'Zaliczka i raty',
  'installments' = 'Tylko raty',
  'whole' = 'Całość',
}

export enum CONDUCTING_WAYS {
  'on-site' = 'Na miejscu',
  'remote' = 'Zdalnie',
}
