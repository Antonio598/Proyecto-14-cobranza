"use client";

import { useCallback, useEffect, useState } from "react";
import AgingChart from "@/components/AgingChart";
import HistoryPanel from "@/components/HistoryPanel";
import InvoiceTable from "@/components/InvoiceTable";
import KpiCards from "@/components/KpiCards";
import PreviewModal from "@/components/PreviewModal";
import type { AppMode, EmailLog, Invoice } from "@/lib/types";

interface Toast {
  kind: "ok" | "error";
  text: string;
}

export default function Dashboard() {
  const [invoices, setInvoices] = useState<Invoice[]>([]);
  const [history, setHistory] = useState<EmailLog[]>([]);
  const [mode, setMode] = useState<AppMode | null>(null);
  const [busy, setBusy] = useState(false);
  const [preview, setPreview] = useState<Invoice | null>(null);
  const [toast, setToast] = useState<Toast | null>(null);

  const load = useCallback(async () => {
    const r = await fetch("/api/invoices", { cache: "no-store" });
    const d = await r.json();
    setInvoices(d.invoices);
    setHistory(d.history);
    setMode(d.mode);
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  useEffect(() => {
    if (!toast) return;
    const t = setTimeout(() => setToast(null), 5000);
    return () => clearTimeout(t);
  }, [toast]);

  async function send(ids: string[]) {
    setBusy(true);
    try {
      const r = await fetch("/api/send", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ids }),
      });
      const d = await r.json();
      if (!r.ok) throw new Error(d.error ?? "Error al enviar");
      const results = d.results as EmailLog[];
      const failed = results.filter((x) => x.result === "fallido");
      const ok = results.length - failed.length;
      const verb = results.some((x) => x.result === "simulado") ? "simulado" : "enviado";
      setToast(
        failed.length
          ? { kind: "error", text: `${ok} ${verb}s, ${failed.length} fallidos: ${failed[0].error}` }
          : { kind: "ok", text: `${ok} recordatorio${ok === 1 ? "" : "s"} ${verb}${ok === 1 ? "" : "s"}` }
      );
      setPreview(null);
    } catch (e) {
      setToast({ kind: "error", text: e instanceof Error ? e.message : String(e) });
    } finally {
      setBusy(false);
      load();
    }
  }

  async function pay(id: string) {
    await fetch(`/api/invoices/${id}/pay`, { method: "POST" });
    const inv = invoices.find((i) => i.id === id);
    setToast({ kind: "ok", text: `${inv?.folio ?? "Factura"} marcada como pagada` });
    load();
  }

  async function reset() {
    await fetch("/api/reset", { method: "POST" });
    setToast({ kind: "ok", text: "Datos de prueba restablecidos" });
    load();
  }

  return (
    <main className="mx-auto max-w-7xl space-y-6 p-6">
      <header className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="text-2xl font-semibold">Cobranza</h1>
          <p className="text-sm text-slate-500">Facturas pendientes y recordatorios de pago vía Resend</p>
        </div>
        <button onClick={reset} className="rounded-lg px-3 py-2 text-sm text-slate-500 hover:bg-slate-200">
          Restablecer datos de prueba
        </button>
      </header>

      {mode && !mode.hasApiKey && (
        <div className="rounded-lg border border-slate-200 bg-slate-100 px-4 py-3 text-sm text-slate-700">
          <b>Modo simulación:</b> no hay <code>RESEND_API_KEY</code> en <code>.env.local</code>, los correos se
          registran pero no se envían.
        </div>
      )}
      {mode?.hasApiKey && mode.testOverride && (
        <div className="rounded-lg border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-800">
          <b>Modo prueba:</b> todos los correos se redirigen a <b>{mode.testOverride}</b> (remitente: {mode.from}).
        </div>
      )}

      <KpiCards invoices={invoices} history={history} />

      <div className="grid gap-6 lg:grid-cols-3">
        <div className="lg:col-span-2">
          <AgingChart invoices={invoices} />
        </div>
        <HistoryPanel history={history} />
      </div>

      <InvoiceTable invoices={invoices} busy={busy} onSend={send} onPay={pay} onPreview={setPreview} />

      {preview && (
        <PreviewModal
          invoice={preview}
          sending={busy}
          onClose={() => setPreview(null)}
          onSend={() => send([preview.id])}
        />
      )}

      {toast && (
        <div
          role="status"
          className={`fixed bottom-6 right-6 z-50 max-w-sm rounded-lg px-4 py-3 text-sm text-white shadow-lg ${
            toast.kind === "ok" ? "bg-slate-900" : "bg-red-600"
          }`}
        >
          {toast.text}
        </div>
      )}
    </main>
  );
}
