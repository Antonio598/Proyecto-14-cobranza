import { getInvoice } from "@/lib/store";
import { buildEmail } from "@/lib/templates";

export const dynamic = "force-dynamic";

export function GET(req: Request) {
  const id = new URL(req.url).searchParams.get("id") ?? "";
  const inv = getInvoice(id);
  if (!inv) return new Response("Factura no encontrada", { status: 404 });
  const { subject, html } = buildEmail(inv);
  return new Response(html, {
    headers: { "Content-Type": "text/html; charset=utf-8", "X-Email-Subject": encodeURIComponent(subject) },
  });
}
