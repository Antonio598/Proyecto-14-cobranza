import { NextResponse } from "next/server";
import { getMode, isValidEmail, isValidFrom } from "@/lib/mailer";
import { updateSettings } from "@/lib/store";
import type { Settings } from "@/lib/types";

export async function POST(req: Request) {
  const body = (await req.json().catch(() => ({}))) as { from?: unknown; testOverride?: unknown };
  const patch: Settings = {};

  if (typeof body.from === "string") {
    const from = body.from.trim();
    if (from && !isValidFrom(from))
      return NextResponse.json(
        { error: "Remitente inválido. Usa email@dominio.com o Nombre <email@dominio.com>" },
        { status: 400 }
      );
    patch.from = from || undefined;
  }

  if (body.testOverride === null || typeof body.testOverride === "string") {
    const v = typeof body.testOverride === "string" ? body.testOverride.trim() : "";
    if (v && !isValidEmail(v)) return NextResponse.json({ error: "Email de prueba inválido" }, { status: 400 });
    patch.testOverride = v || null;
  }

  updateSettings(patch);
  return NextResponse.json({ mode: getMode() });
}
