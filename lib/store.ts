import { seedInvoices } from "./data";
import type { EmailLog, Invoice, Settings } from "./types";

// Store en memoria (demo). Se guarda en globalThis para sobrevivir al hot-reload de Next en dev.
interface Store {
  invoices: Invoice[];
  history: EmailLog[];
  settings: Settings;
}

const g = globalThis as unknown as { __cobranzaStore?: Store };
const store: Store = (g.__cobranzaStore ??= { invoices: seedInvoices(), history: [], settings: {} });

export const getInvoices = () => store.invoices;
export const getInvoice = (id: string) => store.invoices.find((i) => i.id === id);
export const getHistory = () => store.history;
// Por si el store se creó antes de existir "settings" (hot reload)
export const getSettings = (): Settings => (store.settings ??= {});
export function updateSettings(patch: Settings) {
  store.settings = { ...getSettings(), ...patch };
}

export function markPaid(id: string): Invoice | undefined {
  const inv = getInvoice(id);
  if (inv) {
    inv.status = "pagada";
    inv.paidAt = new Date().toISOString();
  }
  return inv;
}

export function logEmail(entry: EmailLog) {
  store.history.unshift(entry);
  if (entry.result !== "fallido") {
    const inv = getInvoice(entry.invoiceId);
    if (inv) {
      inv.remindersSent += 1;
      inv.lastReminderAt = entry.sentAt;
    }
  }
}

export function resetStore() {
  store.invoices = seedInvoices();
  store.history = [];
}
