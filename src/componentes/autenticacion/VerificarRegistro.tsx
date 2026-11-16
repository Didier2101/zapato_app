"use client";

import { useState } from "react";
import Link from "next/link";
import { MailCheck } from "lucide-react";
import { confirmarRegistro } from "@/servicios/autenticacion.service";
import { ErrorApi } from "@/servicios/expertos.service";

export function VerificarRegistro() {
  const [ocupado, setOcupado] = useState(false);
  const [completo, setCompleto] = useState(false);
  const [error, setError] = useState<string | null>(null);
  async function confirmar() {
    const token = window.location.hash.slice(1);
    if (!token) {
      setError("El enlace está incompleto. Solicita uno nuevo.");
      return;
    }
    setOcupado(true);
    setError(null);
    try {
      await confirmarRegistro(token);
      window.history.replaceState(null, "", window.location.pathname);
      setCompleto(true);
    } catch (fallo: unknown) {
      setError(fallo instanceof ErrorApi ? fallo.message : "No se pudo confirmar el correo.");
    } finally {
      setOcupado(false);
    }
  }
  return (
    <main className="mx-auto w-full max-w-md px-6 py-16 sm:py-20">
      <section className="rounded-2xl bg-brand-gray-50 p-6 sm:p-8">
        <p className="text-xs font-bold uppercase tracking-[0.12em] text-brand-navy">Cuenta de experto</p>
        <h1 className="mt-2 text-3xl font-semibold tracking-[-0.04em]">Confirmar correo</h1>
        {completo ? <p role="status" className="mt-4 rounded-lg bg-brand-white p-3 text-sm leading-6 text-brand-navy">Correo confirmado. Ya puedes iniciar sesión y completar tu perfil.</p> : (
          <>
            <p className="mt-3 text-sm leading-6 text-brand-navy">Confirma tu correo para activar el acceso. El enlace vence en una hora.</p>
            {error && <p role="alert" className="mt-4 rounded-lg bg-brand-white p-3 text-sm text-brand-navy">{error}</p>}
            <button type="button" onClick={() => void confirmar()} disabled={ocupado} aria-label="Confirmar correo" className="mt-6 inline-flex min-h-12 w-full items-center justify-center gap-2 rounded-md bg-brand-navy px-5 text-sm font-semibold text-brand-white transition hover:bg-brand-amber hover:text-brand-navy focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-amber disabled:cursor-wait disabled:opacity-60"><MailCheck size={18} aria-hidden="true" /><span>{ocupado ? "Confirmando..." : "Confirmar correo"}</span></button>
            <Link href="/reenviar-confirmacion" className="mt-4 inline-flex rounded-md px-2 py-1 text-sm font-semibold text-brand-navy transition hover:bg-brand-white">Solicitar otro enlace</Link>
          </>
        )}
        {completo && <Link href="/acceso" className="mt-5 inline-flex rounded-md px-2 py-1 text-sm font-semibold text-brand-navy transition hover:bg-brand-white">Iniciar sesión</Link>}
      </section>
    </main>
  );
}
