import { NextResponse } from "next/server";
import { getHistory, getInvoices } from "@/lib/store";
import { getMode } from "@/lib/mailer";

export const dynamic = "force-dynamic";

export function GET() {
  return NextResponse.json({ invoices: getInvoices(), history: getHistory(), mode: getMode() });
}
