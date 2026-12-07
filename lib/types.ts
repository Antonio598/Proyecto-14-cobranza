export type InvoiceStatus = "pendiente" | "pagada";

export type Level = "al-dia" | "amable" | "segundo" | "final";

export interface Invoice {
  id: string;
  folio: string;
  client: string;
  contact: string;
  email: string;
  amount: number;
  issuedAt: string; // ISO
  dueAt: string; // ISO
  status: InvoiceStatus;
  paidAt?: string;
  remindersSent: number;
  lastReminderAt?: string;
}

export type EmailResult = "enviado" | "fallido" | "simulado";

export interface EmailLog {
  id: string;
  invoiceId: string;
  folio: string;
  client: string;
  to: string;
  level: Level;
  subject: string;
  result: EmailResult;
  error?: string;
  resendId?: string;
  sentAt: string;
}

export interface AppMode {
  hasApiKey: boolean;
  testOverride: string | null;
  from: string;
}
