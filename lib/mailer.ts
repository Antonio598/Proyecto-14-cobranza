import { Resend } from "resend";
import { getInvoice, getSettings, logEmail } from "./store";
import { buildEmail } from "./templates";
import type { AppMode, EmailLog } from "./types";

const DEFAULT_FROM = "Cobranza <onboarding@resend.dev>";
// Email de prueba por defecto si no hay TEST_EMAIL_OVERRIDE ni valor guardado en el panel
const DEFAULT_TEST_EMAIL = "marc@automizeai.es";
const EMAIL = /^[^\s<>@]+@[^\s<>@]+\.[^\s<>@]+$/;
const NAMED_EMAIL = /^[^<>]+<[^\s<>@]+@[^\s<>@]+\.[^\s<>@]+>$/;

// Paneles como Easypanel guardan las comillas literalmente: "Cobranza <a@b.com>" → Cobranza <a@b.com>
function clean(value: string | undefined): string {
  return (value ?? "").trim().replace(/^(['"])(.*)\1$/, "$2").trim();
}

export const isValidFrom = (v: string) => EMAIL.test(v) || NAMED_EMAIL.test(v);
export const isValidEmail = (v: string) => EMAIL.test(v);

function resolveFrom(): { from: string; source: "panel" | "env" | "default"; envRaw: string | null } {
  const ui = getSettings().from;
  const raw = process.env.RESEND_FROM ?? null;
  if (ui && isValidFrom(ui)) return { from: ui, source: "panel", envRaw: raw };
  const v = clean(raw ?? undefined);
  if (isValidFrom(v)) return { from: v, source: "env", envRaw: raw };
  if (v) console.warn(`RESEND_FROM inválido (${JSON.stringify(raw)}); usando ${DEFAULT_FROM}`);
  return { from: DEFAULT_FROM, source: "default", envRaw: raw };
}

export function getMode(): AppMode {
  const settings = getSettings();
  const envOverride = clean(process.env.TEST_EMAIL_OVERRIDE);
  const { from, source, envRaw } = resolveFrom();
  let testOverride: string | null = null;
  let overrideSource: AppMode["overrideSource"] = "none";
  if (settings.testOverride !== undefined) {
    testOverride = settings.testOverride;
    overrideSource = "panel";
  } else if (isValidEmail(envOverride)) {
    testOverride = envOverride;
    overrideSource = "env";
  } else {
    testOverride = DEFAULT_TEST_EMAIL;
    overrideSource = "default";
  }
  return {
    hasApiKey: Boolean(clean(process.env.RESEND_API_KEY)),
    testOverride,
    overrideSource,
    from,
    fromSource: source,
    env: {
      RESEND_FROM: envRaw,
      TEST_EMAIL_OVERRIDE: process.env.TEST_EMAIL_OVERRIDE ?? null,
    },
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
