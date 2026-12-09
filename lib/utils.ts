import type { Invoice, Level } from "./types";

const DAY = 24 * 60 * 60 * 1000;

export function daysOverdue(inv: Pick<Invoice, "dueAt">, now = Date.now()): number {
  const diff = Math.floor((now - new Date(inv.dueAt).getTime()) / DAY);
  return diff > 0 ? diff : 0;
}

export function levelFor(days: number): Level {
  if (days <= 0) return "al-dia";
  if (days <= 30) return "amable";
  if (days <= 60) return "segundo";
  return "final";
}

export const LEVEL_LABEL: Record<Level, string> = {
  "al-dia": "Por vencer",
  amable: "Recordatorio",
  segundo: "Segundo aviso",
  final: "Aviso final",
};

const currency = new Intl.NumberFormat("es-ES", {
  style: "currency",
  currency: "EUR",
  // es-ES no agrupa miles en cifras de 4 dígitos por defecto (4890,50 €)
  useGrouping: "always",
} as Intl.NumberFormatOptions);
export const money = (n: number) => currency.format(n);

const dateFmt = new Intl.DateTimeFormat("es-ES", { day: "2-digit", month: "short", year: "numeric" });
export const fmtDate = (iso: string) => dateFmt.format(new Date(iso));

const dateTimeFmt = new Intl.DateTimeFormat("es-ES", {
  day: "2-digit",
  month: "short",
  hour: "2-digit",
  minute: "2-digit",
});
export const fmtDateTime = (iso: string) => dateTimeFmt.format(new Date(iso));
