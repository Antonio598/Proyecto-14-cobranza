"use client";

import { Bar, BarChart, CartesianGrid, Cell, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import type { Invoice } from "@/lib/types";
import { daysOverdue, levelFor, money } from "@/lib/utils";

const BUCKETS = [
  { key: "al-dia", name: "Por vencer", color: "#3b82f6" },
  { key: "amable", name: "1–30 días", color: "#14b8a6" },
  { key: "segundo", name: "31–60 días", color: "#f59e0b" },
  { key: "final", name: "60+ días", color: "#ef4444" },
] as const;

export default function AgingChart({ invoices }: { invoices: Invoice[] }) {
  const pending = invoices.filter((i) => i.status === "pendiente");
  const data = BUCKETS.map((b) => {
    const items = pending.filter((i) => levelFor(daysOverdue(i)) === b.key);
    return { ...b, total: items.reduce((s, i) => s + i.amount, 0), count: items.length };
  });

  return (
    <div className="rounded-xl border border-slate-200 bg-white p-5">
      <div className="mb-4">
        <h2 className="font-semibold">Antigüedad de saldos</h2>
        <p className="text-sm text-slate-500">Monto pendiente por días de atraso</p>
      </div>
      <div className="h-64">
        <ResponsiveContainer width="100%" height="100%">
          <BarChart data={data} margin={{ left: 10, right: 10 }}>
            <CartesianGrid vertical={false} stroke="#e2e8f0" />
            <XAxis dataKey="name" tickLine={false} axisLine={false} fontSize={12} />
            <YAxis
              tickLine={false}
              axisLine={false}
              fontSize={12}
              tickFormatter={(v: number) => `${(v / 1000).toFixed(0)}k €`}
            />
            <Tooltip
              cursor={{ fill: "#f1f5f9" }}
              formatter={(v: number, _n, p) => [`${money(v)} · ${p.payload.count} facturas`, "Pendiente"]}
            />
            <Bar dataKey="total" radius={[6, 6, 0, 0]}>
              {data.map((d) => (
                <Cell key={d.key} fill={d.color} />
              ))}
            </Bar>
          </BarChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
}
