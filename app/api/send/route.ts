import { NextResponse } from "next/server";
import { sendReminders } from "@/lib/mailer";

export async function POST(req: Request) {
  const body = (await req.json().catch(() => null)) as { ids?: unknown } | null;
  const ids = Array.isArray(body?.ids) ? body.ids.filter((x): x is string => typeof x === "string") : [];
  if (ids.length === 0) return NextResponse.json({ error: "No se indicaron facturas" }, { status: 400 });
  const results = await sendReminders(ids);
  return NextResponse.json({ results });
}
