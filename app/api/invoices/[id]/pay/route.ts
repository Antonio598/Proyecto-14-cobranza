import { NextResponse } from "next/server";
import { markPaid } from "@/lib/store";

export async function POST(_req: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const inv = markPaid(id);
  if (!inv) return NextResponse.json({ error: "Factura no encontrada" }, { status: 404 });
  return NextResponse.json({ invoice: inv });
}
