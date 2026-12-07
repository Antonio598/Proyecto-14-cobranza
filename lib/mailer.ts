import { Resend } from "resend";
import { getInvoice, logEmail } from "./store";
import { buildEmail } from "./templates";
import type { AppMode, EmailLog } from "./types";

export function getMode(): AppMode {
  return {
    hasApiKey: Boolean(process.env.RESEND_API_KEY),
    testOverride: process.env.TEST_EMAIL_OVERRIDE || null,
    from: process.env.RESEND_FROM || "Cobranza <onboarding@resend.dev>",
  };
}

const sleep = (ms: number) => new Promise((r) => setTimeout(r, ms));

export async function sendReminders(ids: string[]): Promise<EmailLog[]> {
  const mode = getMode();
  const resend = mode.hasApiKey ? new Resend(process.env.RESEND_API_KEY) : null;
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
