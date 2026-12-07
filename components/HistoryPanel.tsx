import type { EmailLog, EmailResult } from "@/lib/types";
import { fmtDateTime, LEVEL_LABEL } from "@/lib/utils";

const RESULT_STYLE: Record<EmailResult, string> = {
  enviado: "bg-emerald-50 text-emerald-700",
  simulado: "bg-slate-100 text-slate-600",
  fallido: "bg-red-50 text-red-700",
};

export default function HistoryPanel({ history }: { history: EmailLog[] }) {
  return (
    <div className="rounded-xl border border-slate-200 bg-white p-5">
      <h2 className="font-semibold">Historial de envíos</h2>
      <p className="text-sm text-slate-500">{history.length} correos en esta sesión</p>
      <ul className="mt-4 max-h-[22rem] space-y-3 overflow-y-auto pr-1">
        {history.length === 0 && (
          <li className="rounded-lg border border-dashed border-slate-200 p-6 text-center text-sm text-slate-400">
            Aún no se han enviado recordatorios
          </li>
        )}
        {history.map((h) => (
          <li key={h.id} className="rounded-lg border border-slate-100 p-3">
            <div className="flex items-center justify-between gap-2">
              <span className="truncate text-sm font-medium">{h.client}</span>
              <span className={`shrink-0 rounded-full px-2 py-0.5 text-xs font-medium ${RESULT_STYLE[h.result]}`}>
                {h.result}
              </span>
            </div>
            <div className="mt-0.5 text-xs text-slate-500">
              {h.folio} · {LEVEL_LABEL[h.level]} · {fmtDateTime(h.sentAt)}
            </div>
            <div className="truncate text-xs text-slate-400">→ {h.to}</div>
            {h.error && <div className="mt-1 text-xs text-red-600">{h.error}</div>}
          </li>
        ))}
      </ul>
    </div>
  );
}
