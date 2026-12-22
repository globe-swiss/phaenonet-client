import { FieldValue, Timestamp } from '@angular/fire/firestore';

export interface Invite {
  user: string;
  email: string;
  locale: string;
  register_nick?: string;
  register_user?: string;
  register_date?: Timestamp;
  sent?: Timestamp;
  resend?: number | FieldValue;
  created?: Timestamp;
  modified?: Timestamp;
}
