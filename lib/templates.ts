import type { Invoice, Level } from "./types";
import { daysOverdue, fmtDate, levelFor, money as fmtMoney } from "./utils";

const money = (n: number) => `${fmtMoney(n)} MXN`;

const COMPANY = "Tu Empresa S.A. de C.V.";

interface Tone {
  color: string;
  badge: string;
  subject: (inv: Invoice) => string;
  intro: (inv: Invoice, days: number) => string;
  closing: string;
}

const TONES: Record<Level, Tone> = {
  "al-dia": {
    color: "#2563eb",
    badge: "Recordatorio",
    subject: (i) => `Recordatorio: factura ${i.folio} por ${money(i.amount)} próxima a vencer`,
    intro: (i) =>
      `Te recordamos que la factura <b>${i.folio}</b> vence el <b>${fmtDate(i.dueAt)}</b>. Si ya realizaste el pago, ignora este mensaje.`,
    closing: "Gracias por tu preferencia.",
  },
  amable: {
    color: "#0d9488",
    badge: "Factura pendiente",
    subject: (i) => `Factura pendiente ${i.folio} por ${money(i.amount)}`,
    intro: (i, d) =>
      `Notamos que la factura <b>${i.folio}</b> tiene un saldo pendiente con <b>${d} día${d === 1 ? "" : "s"}</b> de atraso. Seguramente se trata de un descuido; te agradeceríamos regularizarla a la brevedad.`,
    closing: "Si ya realizaste el pago, por favor compártenos el comprobante. ¡Gracias!",
  },
  segundo: {
    color: "#d97706",
    badge: "Segundo aviso",
    subject: (i) => `Segundo aviso: factura ${i.folio} vencida por ${money(i.amount)}`,
    intro: (i, d) =>
      `Este es un segundo aviso: la factura <b>${i.folio}</b> acumula <b>${d} días</b> de atraso. Te pedimos realizar el pago o contactarnos para acordar una fecha.`,
    closing: "Quedamos atentos a tu respuesta para evitar cargos adicionales.",
  },
  final: {
    color: "#dc2626",
    badge: "Aviso final",
    subject: (i) => `AVISO FINAL: factura ${i.folio} con ${money(i.amount)} vencido`,
    intro: (i, d) =>
      `La factura <b>${i.folio}</b> tiene <b>${d} días</b> de atraso. De no recibir el pago en los próximos 5 días hábiles, nos veremos obligados a suspender el servicio y turnar el caso a cobranza.`,
    closing: "Si existe algún inconveniente, contáctanos hoy mismo para encontrar una solución.",
  },
};

export function buildEmail(inv: Invoice, opts: { redirectedFrom?: string } = {}) {
  const days = daysOverdue(inv);
  const level = levelFor(days);
  const t = TONES[level];

  const redirectNote = opts.redirectedFrom
    ? `<div style="background:#fef3c7;color:#92400e;padding:10px 14px;border-radius:8px;font-size:12px;margin-bottom:16px">
        <b>Modo prueba:</b> este correo iba dirigido a ${opts.redirectedFrom}
       </div>`
    : "";

  const row = (k: string, v: string) =>
    `<tr><td style="padding:8px 0;color:#64748b;font-size:14px">${k}</td><td style="padding:8px 0;text-align:right;font-size:14px;color:#0f172a"><b>${v}</b></td></tr>`;

  const html = `<!DOCTYPE html><html><body style="margin:0;background:#f1f5f9;font-family:Segoe UI,Helvetica,Arial,sans-serif">
  <div style="max-width:560px;margin:0 auto;padding:24px">
    ${redirectNote}
    <div style="background:#fff;border-radius:12px;overflow:hidden;border:1px solid #e2e8f0">
      <div style="background:${t.color};padding:20px 24px;color:#fff">
        <div style="font-size:12px;letter-spacing:.08em;text-transform:uppercase;opacity:.9">${t.badge}</div>
        <div style="font-size:22px;font-weight:700;margin-top:4px">${money(inv.amount)}</div>
      </div>
      <div style="padding:24px">
        <p style="margin:0 0 12px;font-size:15px;color:#0f172a">Hola ${inv.contact},</p>
        <p style="margin:0 0 20px;font-size:15px;color:#334155;line-height:1.55">${t.intro(inv, days)}</p>
        <table style="width:100%;border-collapse:collapse;border-top:1px solid #e2e8f0;border-bottom:1px solid #e2e8f0">
          ${row("Cliente", inv.client)}
          ${row("Folio", inv.folio)}
          ${row("Emitida", fmtDate(inv.issuedAt))}
          ${row("Vencimiento", fmtDate(inv.dueAt))}
          ${days > 0 ? row("Días de atraso", String(days)) : ""}
          ${row("Monto pendiente", money(inv.amount))}
        </table>
        <p style="margin:20px 0 0;font-size:14px;color:#334155;line-height:1.55">${t.closing}</p>
        <p style="margin:20px 0 0;font-size:14px;color:#334155">Atentamente,<br><b>Equipo de Cobranza</b><br>${COMPANY}</p>
      </div>
    </div>
    <p style="text-align:center;color:#94a3b8;font-size:12px;margin-top:16px">Este es un mensaje automático de ${COMPANY}.</p>
  </div></body></html>`;

  return { subject: t.subject(inv), html, level, days };
}
