"use client";

import { useState, type FormEvent } from "react";
import Link from "next/link";
import { Send } from "lucide-react";
import { reenviarConfirmacion } from "@/servicios/autenticacion.service";
import { ErrorApi } from "@/servicios/expertos.service";

export function ReenviarConfirmacion() {
  const [correo, setCorreo] = useState("");
  const [contrasena, setContrasena] = useState("");
  const [ocupado, setOcupado] = useState(false);
  const [mensaje, setMensaje] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  async function enviar(evento: FormEvent<HTMLFormElement>) {
    evento.preventDefault();
    setOcupado(true);
    setError(null);
    setMensaje(null);
    try {
      await reenviarConfirmacion(correo, contrasena);
      setContrasena("");
      setMensaje("Enviamos un nuevo enlace. Revisa tu correo.");
    } catch (fallo: unknown) {
      setError(fallo instanceof ErrorApi ? fallo.message : "No se pudo enviar el enlace.");
    } finally {
      setOcupado(false);
    }
  }
  return (
    <main className="mx-auto max-w-2xl px-5 py-16">
      <section className="rounded-2xl border border-brand-navy bg-brand-white p-6 sm:p-8">
        <h1 className="text-2xl font-semibold">Reenviar confirmación</h1>
        <p className="mt-3 text-sm text-brand-navy">Ingresa el correo y la contraseña de tu cuenta de experto.</p>
        <form onSubmit={(evento) => void enviar(evento)} className="mt-5 grid gap-4">
          <label className="grid gap-2 text-sm font-semibold text-brand-navy">Correo<input required type="email" maxLength={254} autoComplete="email" value={correo} onChange={(e) => setCorreo(e.target.value)} className="min-h-11 rounded-lg border border-brand-navy bg-brand-white px-3 text-brand-navy" /></label>
          <label className="grid gap-2 text-sm font-semibold text-brand-navy">Contraseña<input required type="password" maxLength={128} autoComplete="current-password" value={contrasena} onChange={(e) => setContrasena(e.target.value)} className="min-h-11 rounded-lg border border-brand-navy bg-brand-white px-3 text-brand-navy" /></label>
          {error && <p role="alert" className="text-sm text-brand-navy">{error}</p>}
          {mensaje && <p role="status" className="text-sm text-brand-navy">{mensaje}</p>}
          <div><button type="submit" disabled={ocupado} aria-label="Reenviar confirmación" className="inline-flex min-h-11 items-center gap-2 rounded-lg border border-brand-amber bg-brand-navy px-5 text-sm font-semibold text-brand-white disabled:opacity-60"><Send size={18} aria-hidden="true" /><span className="max-lg:sr-only">{ocupado ? "Enviando..." : "Enviar enlace"}</span></button></div>
        </form>
        <Link href="/acceso" className="mt-5 inline-block font-semibold text-brand-navy underline decoration-brand-amber">Volver a iniciar sesión</Link>
      </section>
    </main>
  );
}
