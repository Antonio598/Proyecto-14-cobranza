"use client";

import { useEffect, useState } from "react";
import type { AppMode } from "@/lib/types";

const SOURCE_LABEL = { panel: "desde este panel", env: "variable de entorno", default: "valor por defecto", none: "" };

interface Props {
  mode: AppMode;
  onSaved: (mode: AppMode, msg: string) => void;
  onError: (msg: string) => void;
}

export default function SettingsPanel({ mode, onSaved, onError }: Props) {
  const [open, setOpen] = useState(false);
  const [from, setFrom] = useState(mode.from);
  const [override, setOverride] = useState(mode.testOverride ?? "");
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    setFrom(mode.from);
    setOverride(mode.testOverride ?? "");
  }, [mode.from, mode.testOverride]);

  async function save() {
    setSaving(true);
    try {
      const r = await fetch("/api/settings", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ from, testOverride: override }),
      });
      const d = await r.json();
      if (!r.ok) throw new Error(d.error ?? "No se pudo guardar");
      onSaved(d.mode, "Configuración guardada");
    } catch (e) {
      onError(e instanceof Error ? e.message : String(e));
    } finally {
      setSaving(false);
    }
  }

  const ok = mode.hasApiKey && mode.testOverride;
  const status = !mode.hasApiKey
    ? { cls: "border-slate-200 bg-slate-100 text-slate-700", text: "Modo simulación: falta RESEND_API_KEY, los correos no se envían." }
    : mode.testOverride
      ? { cls: "border-amber-200 bg-amber-50 text-amber-800", text: `Modo prueba: todos los correos se redirigen a ${mode.testOverride}.` }
      : { cls: "border-red-200 bg-red-50 text-red-800", text: "Envío real a los clientes. Con onboarding@resend.dev fallará: define un email de prueba o verifica tu dominio en Resend." };

  return (
    <div className={`rounded-lg border text-sm ${status.cls}`}>
      <button onClick={() => setOpen((o) => !o)} className="flex w-full items-center justify-between gap-4 px-4 py-3 text-left">
        <span>
          <b>{ok ? "✓ " : ""}</b>
          {status.text}
        </span>
        <span className="shrink-0 underline">{open ? "Ocultar" : "Configuración de envío"}</span>
      </button>

      {open && (
        <div className="space-y-4 border-t border-current/10 bg-white px-4 py-4 text-slate-700">
          <div className="grid gap-4 md:grid-cols-2">
            <label className="block">
              <span className="font-medium">Email de prueba (redirige todos los envíos)</span>
              <input
                value={override}
                onChange={(e) => setOverride(e.target.value)}
                placeholder="tu-email@gmail.com"
                className="mt-1 w-full rounded-lg border border-slate-200 px-3 py-2 outline-none focus:border-indigo-400"
              />
              <span className="mt-1 block text-xs text-slate-500">
                Debe ser el email de tu cuenta de Resend mientras uses onboarding@resend.dev. Vacío = enviar a los clientes reales.
              </span>
            </label>
            <label className="block">
              <span className="font-medium">Remitente</span>
              <input
                value={from}
                onChange={(e) => setFrom(e.target.value)}
                placeholder="Cobranza <onboarding@resend.dev>"
                className="mt-1 w-full rounded-lg border border-slate-200 px-3 py-2 outline-none focus:border-indigo-400"
              />
              <span className="mt-1 block text-xs text-slate-500">Actual: {SOURCE_LABEL[mode.fromSource]}</span>
            </label>
          </div>

          <div className="rounded-lg bg-slate-50 p-3 font-mono text-xs text-slate-600">
            <div>RESEND_API_KEY: {mode.hasApiKey ? "detectada" : "NO detectada"}</div>
            <div>RESEND_FROM (crudo): {mode.env.RESEND_FROM === null ? "no definida" : JSON.stringify(mode.env.RESEND_FROM)}</div>
            <div>
              TEST_EMAIL_OVERRIDE (crudo):{" "}
              {mode.env.TEST_EMAIL_OVERRIDE === null ? "no definida" : JSON.stringify(mode.env.TEST_EMAIL_OVERRIDE)}
            </div>
          </div>

          <div className="flex items-center justify-between gap-4">
            <span className="text-xs text-slate-500">
              Lo que guardes aquí se pierde al reiniciar el contenedor; para dejarlo fijo usa las variables en Easypanel.
            </span>
            <button
              onClick={save}
              disabled={saving}
              className="shrink-0 rounded-lg bg-indigo-600 px-4 py-2 font-medium text-white hover:bg-indigo-700 disabled:opacity-50"
            >
              {saving ? "Guardando…" : "Guardar"}
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
