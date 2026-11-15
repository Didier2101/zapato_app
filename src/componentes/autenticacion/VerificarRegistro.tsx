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
    <main className="mx-auto max-w-2xl px-5 py-16">
      <section className="rounded-2xl border border-brand-navy bg-brand-white p-6 sm:p-8">
        <h1 className="text-2xl font-semibold">Confirmar cuenta de experto</h1>
        {completo ? <p role="status" className="mt-4 text-brand-navy">Correo confirmado. Ya puedes iniciar sesión y completar tu perfil.</p> : (
          <>
            <p className="mt-3 text-brand-navy">Confirma tu correo para activar el acceso. El enlace vence en una hora.</p>
            {error && <p role="alert" className="mt-4 text-brand-navy">{error}</p>}
            <button type="button" onClick={() => void confirmar()} disabled={ocupado} aria-label="Confirmar correo" className="mt-6 inline-flex min-h-11 items-center gap-2 rounded-lg border border-brand-amber bg-brand-navy px-5 text-sm font-semibold text-brand-white disabled:opacity-60"><MailCheck size={18} aria-hidden="true" /><span className="max-lg:sr-only">{ocupado ? "Confirmando..." : "Confirmar correo"}</span></button>
            <Link href="/reenviar-confirmacion" className="ml-4 inline-block text-sm font-semibold text-brand-navy underline decoration-brand-amber">Solicitar otro enlace</Link>
          </>
        )}
        {completo && <Link href="/acceso" className="mt-5 inline-block font-semibold text-brand-navy underline decoration-brand-amber">Iniciar sesión</Link>}
      </section>
    </main>
  );
}
