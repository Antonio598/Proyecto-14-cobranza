"use client";

import { useMemo, useState } from "react";
import type { Invoice, Level } from "@/lib/types";
import { daysOverdue, fmtDate, LEVEL_LABEL, levelFor, money } from "@/lib/utils";
import LevelBadge from "./LevelBadge";

interface Props {
  invoices: Invoice[];
  busy: boolean;
  onSend: (ids: string[]) => void;
  onPay: (id: string) => void;
  onPreview: (inv: Invoice) => void;
}

type StatusFilter = "pendiente" | "pagada" | "todas";

export default function InvoiceTable({ invoices, busy, onSend, onPay, onPreview }: Props) {
  const [status, setStatus] = useState<StatusFilter>("pendiente");
  const [level, setLevel] = useState<Level | "todos">("todos");
  const [q, setQ] = useState("");
  const [selected, setSelected] = useState<Set<string>>(new Set());

  const rows = useMemo(() => {
    const term = q.trim().toLowerCase();
    return invoices
      .filter((i) => status === "todas" || i.status === status)
      .filter((i) => level === "todos" || (i.status === "pendiente" && levelFor(daysOverdue(i)) === level))
      .filter(
        (i) =>
          !term ||
          [i.client, i.contact, i.email, i.folio].some((s) => s.toLowerCase().includes(term))
      )
      .sort((a, b) => daysOverdue(b) - daysOverdue(a));
  }, [invoices, status, level, q]);

  const selectable = rows.filter((r) => r.status === "pendiente");
  const selectedIds = selectable.filter((r) => selected.has(r.id)).map((r) => r.id);
  const allChecked = selectable.length > 0 && selectedIds.length === selectable.length;
  const overdueIds = invoices.filter((i) => i.status === "pendiente" && daysOverdue(i) > 0).map((i) => i.id);

  const toggle = (id: string) =>
    setSelected((s) => {
      const n = new Set(s);
      if (n.has(id)) n.delete(id);
      else n.add(id);
      return n;
    });

  const send = (ids: string[]) => {
    onSend(ids);
    setSelected(new Set());
  };

  return (
    <div className="rounded-xl border border-slate-200 bg-white">
      <div className="flex flex-wrap items-center gap-3 border-b border-slate-200 p-4">
        <input
          value={q}
          onChange={(e) => setQ(e.target.value)}
          placeholder="Buscar cliente, folio o email…"
          className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm outline-none focus:border-indigo-400 sm:w-64"
        />
        <select
          value={status}
          onChange={(e) => setStatus(e.target.value as StatusFilter)}
          className="rounded-lg border border-slate-200 px-3 py-2 text-sm"
          aria-label="Estado"
        >
          <option value="pendiente">Pendientes</option>
          <option value="pagada">Pagadas</option>
          <option value="todas">Todas</option>
        </select>
        <select
          value={level}
          onChange={(e) => setLevel(e.target.value as Level | "todos")}
          className="rounded-lg border border-slate-200 px-3 py-2 text-sm"
          aria-label="Nivel"
        >
          <option value="todos">Todos los niveles</option>
          {(Object.keys(LEVEL_LABEL) as Level[]).map((l) => (
            <option key={l} value={l}>
              {LEVEL_LABEL[l]}
            </option>
          ))}
        </select>
        <div className="ml-auto flex gap-2">
          <button
            disabled={busy || selectedIds.length === 0}
            onClick={() => send(selectedIds)}
            className="rounded-lg border border-indigo-200 bg-indigo-50 px-3 py-2 text-sm font-medium text-indigo-700 hover:bg-indigo-100 disabled:opacity-50"
          >
            Enviar a seleccionados ({selectedIds.length})
          </button>
          <button
            disabled={busy || overdueIds.length === 0}
            onClick={() => send(overdueIds)}
            className="rounded-lg bg-indigo-600 px-3 py-2 text-sm font-medium text-white hover:bg-indigo-700 disabled:opacity-50"
          >
            {busy ? "Enviando…" : `Enviar a todos los vencidos (${overdueIds.length})`}
          </button>
        </div>
      </div>

      <div className="overflow-x-auto">
        <table className="w-full text-sm">
          <thead className="bg-slate-50 text-left text-xs uppercase tracking-wide text-slate-500">
            <tr>
              <th className="w-10 px-4 py-3">
                <input
                  type="checkbox"
                  checked={allChecked}
                  onChange={() => setSelected(allChecked ? new Set() : new Set(selectable.map((r) => r.id)))}
                  aria-label="Seleccionar todas"
                />
              </th>
              <th className="px-4 py-3">Cliente</th>
              <th className="px-4 py-3">Folio</th>
              <th className="px-4 py-3 text-right">Monto</th>
              <th className="px-4 py-3">Vencimiento</th>
              <th className="px-4 py-3">Estado</th>
              <th className="px-4 py-3">Recordatorios</th>
              <th className="px-4 py-3 text-right">Acciones</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {rows.length === 0 && (
              <tr>
                <td colSpan={8} className="px-4 py-10 text-center text-slate-400">
                  No hay facturas con estos filtros
                </td>
              </tr>
            )}
            {rows.map((inv) => {
              const days = daysOverdue(inv);
              const pending = inv.status === "pendiente";
              return (
                <tr key={inv.id} className="hover:bg-slate-50">
                  <td className="px-4 py-3">
                    {pending && (
                      <input
                        type="checkbox"
                        checked={selected.has(inv.id)}
                        onChange={() => toggle(inv.id)}
                        aria-label={`Seleccionar ${inv.client}`}
                      />
                    )}
                  </td>
                  <td className="px-4 py-3">
                    <div className="font-medium">{inv.client}</div>
                    <div className="text-xs text-slate-500">{inv.email}</div>
                  </td>
                  <td className="px-4 py-3 font-mono text-xs">{inv.folio}</td>
                  <td className="px-4 py-3 text-right font-medium tabular-nums">{money(inv.amount)}</td>
                  <td className="px-4 py-3">
                    <div>{fmtDate(inv.dueAt)}</div>
                    {pending && days > 0 && <div className="text-xs text-red-600">{days} días de atraso</div>}
                  </td>
                  <td className="px-4 py-3">
                    {pending ? (
                      <LevelBadge level={levelFor(days)} />
                    ) : (
                      <span className="inline-flex rounded-full bg-emerald-50 px-2 py-0.5 text-xs font-medium text-emerald-700 ring-1 ring-inset ring-emerald-200">
                        Pagada
                      </span>
                    )}
                  </td>
                  <td className="px-4 py-3 text-xs text-slate-500">
                    {inv.remindersSent > 0 ? `${inv.remindersSent} enviado${inv.remindersSent > 1 ? "s" : ""}` : "—"}
                  </td>
                  <td className="px-4 py-3">
                    <div className="flex justify-end gap-1">
                      <button
                        onClick={() => onPreview(inv)}
                        className="rounded-md px-2 py-1 text-xs text-slate-600 hover:bg-slate-100"
                      >
                        Vista previa
                      </button>
                      {pending && (
                        <>
                          <button
                            disabled={busy}
                            onClick={() => onSend([inv.id])}
                            className="rounded-md px-2 py-1 text-xs font-medium text-indigo-600 hover:bg-indigo-50 disabled:opacity-50"
                          >
                            Enviar
                          </button>
                          <button
                            onClick={() => onPay(inv.id)}
                            className="rounded-md px-2 py-1 text-xs font-medium text-emerald-600 hover:bg-emerald-50"
                          >
                            Marcar pagada
                          </button>
                        </>
                      )}
                    </div>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
}
