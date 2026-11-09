"use client";

import { useState } from "react";
import Link from "next/link";
import { CheckCircle2, MailCheck } from "lucide-react";
import { confirmarCorreo } from "@/servicios/cuenta.service";
import { ErrorApi } from "@/servicios/expertos.service";

export function ConfirmacionCorreo() {
  const [procesando, setProcesando] = useState(false);
  const [completado, setCompletado] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [sinSesion, setSinSesion] = useState(false);

  async function confirmar() {
    const token = window.location.hash.slice(1);
    if (!token) {
      setError("El enlace de confirmación está incompleto.");
      return;
    }
    setProcesando(true);
    setError(null);
    try {
      await confirmarCorreo(token);
      window.history.replaceState(null, "", window.location.pathname);
      setCompletado(true);
    } catch (fallo: unknown) {
      setSinSesion(fallo instanceof ErrorApi && fallo.estadoHttp === 401);
      setError(fallo instanceof ErrorApi ? fallo.message : "No se pudo confirmar el correo.");
    } finally {
      setProcesando(false);
    }
  }
  return (
    <main className="mx-auto max-w-2xl px-5 py-16">
      <section className="rounded-2xl border border-slate-200 bg-white p-6 sm:p-8">
        <h1 className="text-2xl font-semibold">Confirmar nuevo correo</h1>
        {completado ? (
          <p role="status" className="mt-4 flex items-center gap-2 text-emerald-700"><CheckCircle2 size={20} aria-hidden="true" /> Tu correo fue actualizado.</p>
        ) : (
          <>
            <p className="mt-3 text-slate-600">Debes tener iniciada la sesión de la cuenta que solicitó el cambio. El enlace vence una hora después de enviarse.</p>
            {error && <p role="alert" className="mt-4 text-red-700">{error}</p>}
            {sinSesion && <p className="mt-3 text-sm text-slate-600"><Link className="font-semibold text-blue-700 underline" href="/acceso">Inicia sesión</Link> y vuelve a abrir el enlace desde tu correo.</p>}
            <button type="button" onClick={() => void confirmar()} disabled={procesando} aria-label="Confirmar correo" className="mt-6 inline-flex min-h-11 items-center gap-2 rounded-lg bg-blue-700 px-5 text-sm font-semibold text-white hover:bg-blue-800 disabled:opacity-60">
              <MailCheck size={18} aria-hidden="true" /><span className="max-lg:sr-only">{procesando ? "Confirmando..." : "Confirmar correo"}</span>
            </button>
          </>
        )}
        {completado && <Link href="/expertos/cuenta" className="mt-5 inline-block font-semibold text-blue-700 underline">Volver a mi cuenta</Link>}
      </section>
    </main>
  );
}
