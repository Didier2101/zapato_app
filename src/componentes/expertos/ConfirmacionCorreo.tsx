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
      <section className="rounded-2xl bg-brand-gray-50 p-6 text-brand-navy sm:p-8">
        <h1 className="text-2xl font-semibold">Confirmar nuevo correo</h1>
        {completado ? (
          <p role="status" className="mt-4 flex items-center gap-2"><CheckCircle2 size={20} aria-hidden="true" className="text-brand-amber" /> Tu correo fue actualizado.</p>
        ) : (
          <>
            <p className="mt-3">Debes tener iniciada la sesión de la cuenta que solicitó el cambio. El enlace vence una hora después de enviarse.</p>
            {error && <p role="alert" className="mt-4">{error}</p>}
            {sinSesion && <p className="mt-3 text-sm"><Link className="font-semibold underline decoration-brand-amber underline-offset-2" href="/acceso">Inicia sesión</Link> y vuelve a abrir el enlace desde tu correo.</p>}
            <button type="button" onClick={() => void confirmar()} disabled={procesando} aria-label="Confirmar correo" className="mt-6 inline-flex min-h-12 items-center gap-2 rounded-lg border border-brand-amber bg-brand-navy px-5 text-sm font-semibold text-brand-white transition hover:bg-brand-gray-50 hover:text-brand-navy focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-brand-amber disabled:opacity-60">
              <MailCheck size={18} aria-hidden="true" /><span className="max-lg:sr-only">{procesando ? "Confirmando..." : "Confirmar correo"}</span>
            </button>
          </>
        )}
        {completado && <Link href="/expertos/cuenta" className="mt-5 inline-block font-semibold underline decoration-brand-amber underline-offset-2">Volver a mi cuenta</Link>}
      </section>
    </main>
  );
}
