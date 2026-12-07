"use client";

import { useEffect, useState } from "react";
import type { Invoice } from "@/lib/types";

interface Props {
  invoice: Invoice;
  onClose: () => void;
  onSend: () => void;
  sending: boolean;
}

export default function PreviewModal({ invoice, onClose, onSend, sending }: Props) {
  const [subject, setSubject] = useState("");
  const [html, setHtml] = useState("");

  useEffect(() => {
    fetch(`/api/preview?id=${invoice.id}`).then(async (r) => {
      setSubject(decodeURIComponent(r.headers.get("X-Email-Subject") ?? ""));
      setHtml(await r.text());
    });
  }, [invoice.id]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [onClose]);

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4" onClick={onClose}>
      <div
        className="flex max-h-[90vh] w-full max-w-2xl flex-col overflow-hidden rounded-xl bg-white shadow-xl"
        onClick={(e) => e.stopPropagation()}
        role="dialog"
        aria-modal="true"
        aria-label="Vista previa del correo"
      >
        <div className="border-b border-slate-200 px-5 py-4">
          <div className="text-xs text-slate-500">Para: {invoice.contact} &lt;{invoice.email}&gt;</div>
          <div className="mt-1 font-semibold">{subject || "Cargando…"}</div>
        </div>
        <iframe title="Correo" srcDoc={html} className="h-[60vh] w-full bg-slate-100" />
        <div className="flex justify-end gap-2 border-t border-slate-200 px-5 py-3">
          <button onClick={onClose} className="rounded-lg px-4 py-2 text-sm text-slate-600 hover:bg-slate-100">
            Cerrar
          </button>
          <button
            onClick={onSend}
            disabled={sending || invoice.status === "pagada"}
            className="rounded-lg bg-indigo-600 px-4 py-2 text-sm font-medium text-white hover:bg-indigo-700 disabled:opacity-50"
          >
            {sending ? "Enviando…" : "Enviar este correo"}
          </button>
        </div>
      </div>
    </div>
  );
}
