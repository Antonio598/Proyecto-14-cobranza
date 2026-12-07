import { Resend } from "resend";
import { getInvoice, logEmail } from "./store";
import { buildEmail } from "./templates";
import type { AppMode, EmailLog } from "./types";

const DEFAULT_FROM = "Cobranza <onboarding@resend.dev>";
const EMAIL = /^[^\s<>@]+@[^\s<>@]+\.[^\s<>@]+$/;
const NAMED_EMAIL = /^[^<>]+<[^\s<>@]+@[^\s<>@]+\.[^\s<>@]+>$/;

// Paneles como Easypanel guardan las comillas literalmente: "Cobranza <a@b.com>" → Cobranza <a@b.com>
function clean(value: string | undefined): string {
  return (value ?? "").trim().replace(/^(['"])(.*)\1$/, "$2").trim();
}

function resolveFrom(): string {
  const v = clean(process.env.RESEND_FROM);
  if (EMAIL.test(v) || NAMED_EMAIL.test(v)) return v;
  if (v) console.warn(`RESEND_FROM inválido (${JSON.stringify(v)}); usando ${DEFAULT_FROM}`);
  return DEFAULT_FROM;
}

export function getMode(): AppMode {
  const override = clean(process.env.TEST_EMAIL_OVERRIDE);
  return {
    hasApiKey: Boolean(clean(process.env.RESEND_API_KEY)),
    testOverride: EMAIL.test(override) ? override : null,
    from: resolveFrom(),
  };
}

const sleep = (ms: number) => new Promise((r) => setTimeout(r, ms));

export async function sendReminders(ids: string[]): Promise<EmailLog[]> {
  const mode = getMode();
  const resend = mode.hasApiKey ? new Resend(clean(process.env.RESEND_API_KEY)) : null;
  const results: EmailLog[] = [];

  for (const id of ids) {
    const inv = getInvoice(id);
    if (!inv || inv.status === "pagada") continue;

    const to = mode.testOverride ?? inv.email;
    const { subject, html, level } = buildEmail(inv, {
      redirectedFrom: mode.testOverride ? inv.email : undefined,
    });

    const entry: EmailLog = {
      id: crypto.randomUUID(),
      invoiceId: inv.id,
      folio: inv.folio,
      client: inv.client,
      to,
      level,
      subject,
      result: "simulado",
      sentAt: new Date().toISOString(),
    };

    if (resend) {
      try {
        const { data, error } = await resend.emails.send({ from: mode.from, to, subject, html });
        if (error) {
          entry.result = "fallido";
          entry.error = error.message;
        } else {
          entry.result = "enviado";
          entry.resendId = data?.id;
        }
      } catch (e) {
        entry.result = "fallido";
        entry.error = e instanceof Error ? e.message : String(e);
      }
      // Resend limita a ~2 req/s en el plan gratuito
      if (ids.length > 1) await sleep(550);
    }

    logEmail(entry);
    results.push(entry);
  }
  return results;
}
