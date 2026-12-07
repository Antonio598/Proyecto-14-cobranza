import type { EmailLog, Invoice } from "@/lib/types";
import { daysOverdue, money } from "@/lib/utils";

export default function KpiCards({ invoices, history }: { invoices: Invoice[]; history: EmailLog[] }) {
  const pending = invoices.filter((i) => i.status === "pendiente");
  const overdue = pending.filter((i) => daysOverdue(i) > 0);
  const totalPending = pending.reduce((s, i) => s + i.amount, 0);
  const totalOverdue = overdue.reduce((s, i) => s + i.amount, 0);
  const total = invoices.reduce((s, i) => s + i.amount, 0);
  const collected = total - totalPending;
  const rate = total ? (collected / total) * 100 : 0;
  const sent = history.filter((h) => h.result !== "fallido").length;
  const failed = history.filter((h) => h.result === "fallido").length;

  const cards = [
    { label: "Por cobrar", value: money(totalPending), sub: `${pending.length} facturas pendientes` },
    { label: "Vencido", value: money(totalOverdue), sub: `${overdue.length} clientes con atraso`, accent: "text-red-600" },
    { label: "Tasa de cobro", value: `${rate.toFixed(1)}%`, sub: `${money(collected)} cobrado`, bar: rate },
    { label: "Recordatorios", value: String(sent), sub: failed ? `${failed} fallidos` : "enviados en esta sesión" },
  ];

  return (
    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
      {cards.map((c) => (
        <div key={c.label} className="rounded-xl border border-slate-200 bg-white p-5">
          <div className="text-sm text-slate-500">{c.label}</div>
          <div className={`mt-1 text-2xl font-semibold tabular-nums ${c.accent ?? ""}`}>{c.value}</div>
          {c.bar !== undefined && (
            <div className="mt-2 h-1.5 rounded-full bg-slate-100">
              <div className="h-1.5 rounded-full bg-emerald-500" style={{ width: `${c.bar}%` }} />
            </div>
          )}
          <div className="mt-1 text-xs text-slate-500">{c.sub}</div>
        </div>
      ))}
    </div>
  );
}
