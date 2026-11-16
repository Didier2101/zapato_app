"use client";

import { useState } from "react";
import Link from "next/link";
import { Eye, EyeOff, Send } from "lucide-react";
import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import {
  esquemaReenviarConfirmacion,
  type ReenviarConfirmacionFormulario,
} from "@/funcionalidades/autenticacion/esquemas/autenticacion.schema";
import { reenviarConfirmacion } from "@/servicios/autenticacion.service";
import { ErrorApi } from "@/servicios/expertos.service";

export function ReenviarConfirmacion() {
  const [mostrarContrasena, setMostrarContrasena] = useState(false);
  const [mensaje, setMensaje] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const {
    register,
    handleSubmit,
    resetField,
    formState: { errors, isSubmitting },
  } = useForm<ReenviarConfirmacionFormulario>({
    resolver: zodResolver(esquemaReenviarConfirmacion),
    defaultValues: { correo: "", contrasena: "" },
  });

  async function enviar(datos: ReenviarConfirmacionFormulario) {
    setError(null);
    setMensaje(null);
    try {
      await reenviarConfirmacion(datos.correo, datos.contrasena);
      resetField("contrasena");
      setMensaje("Enviamos un nuevo enlace. Revisa tu correo.");
    } catch (fallo: unknown) {
      setError(fallo instanceof ErrorApi ? fallo.message : "No se pudo enviar el enlace.");
    }
  }
  return (
    <main className="mx-auto w-full max-w-md px-6 py-16 sm:py-20">
      <section className="rounded-2xl bg-brand-gray-50 p-6 sm:p-8">
        <p className="text-xs font-bold uppercase tracking-[0.12em] text-brand-navy">Cuenta de experto</p>
        <h1 className="mt-2 text-3xl font-semibold tracking-[-0.04em]">Reenviar confirmación</h1>
        <p className="mt-3 text-sm leading-6 text-brand-navy">Ingresa el correo y la contraseña de tu cuenta de experto.</p>
        <form noValidate onSubmit={handleSubmit(enviar)} className="mt-5 grid gap-4">
          <label className="grid gap-2 text-sm font-semibold text-brand-navy">
            Correo electrónico
            <input type="email" autoComplete="email" placeholder="nombre@correo.com" aria-invalid={Boolean(errors.correo)} aria-describedby={errors.correo ? "error-reenviar-correo" : undefined} {...register("correo")} className="min-h-12 rounded-lg bg-brand-white px-3 font-normal text-brand-navy outline-none transition placeholder:text-brand-navy/60 focus:ring-2 focus:ring-brand-amber" />
            {errors.correo && <span id="error-reenviar-correo" className="font-normal text-red-700" role="alert">{errors.correo.message}</span>}
          </label>
          <label className="grid gap-2 text-sm font-semibold text-brand-navy">
            Contraseña
            <span className="relative">
              <input type={mostrarContrasena ? "text" : "password"} autoComplete="current-password" placeholder="Ingresa tu contraseña" aria-invalid={Boolean(errors.contrasena)} aria-describedby={errors.contrasena ? "error-reenviar-contrasena" : undefined} {...register("contrasena")} className="min-h-12 w-full rounded-lg bg-brand-white px-3 pr-12 font-normal text-brand-navy outline-none transition placeholder:text-brand-navy/60 focus:ring-2 focus:ring-brand-amber" />
              <button
                type="button"
                onClick={() => setMostrarContrasena((mostrar) => !mostrar)}
                aria-label={mostrarContrasena ? "Ocultar contraseña" : "Mostrar contraseña"}
                aria-pressed={mostrarContrasena}
                className="absolute right-2 top-1/2 grid h-9 w-9 -translate-y-1/2 place-items-center rounded-md text-brand-navy transition hover:bg-brand-gray-50 focus-visible:outline-2 focus-visible:outline-brand-amber"
              >
                {mostrarContrasena ? <EyeOff aria-hidden="true" size={20} /> : <Eye aria-hidden="true" size={20} />}
              </button>
            </span>
            {errors.contrasena && <span id="error-reenviar-contrasena" className="font-normal text-red-700" role="alert">{errors.contrasena.message}</span>}
          </label>
          {error && <p role="alert" className="rounded-lg bg-brand-white p-3 text-sm text-brand-navy">{error}</p>}
          {mensaje && <p role="status" className="rounded-lg bg-brand-white p-3 text-sm text-brand-navy">{mensaje}</p>}
          <button type="submit" disabled={isSubmitting} aria-label="Reenviar confirmación" className="inline-flex min-h-12 items-center justify-center gap-2 rounded-md bg-brand-navy px-5 text-sm font-semibold text-brand-white transition hover:bg-brand-amber hover:text-brand-navy focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-amber disabled:cursor-wait disabled:opacity-60">
            <Send size={18} aria-hidden="true" />
            <span>{isSubmitting ? "Enviando..." : "Enviar enlace"}</span>
          </button>
        </form>
        <Link href="/acceso" className="mt-5 inline-flex rounded-md px-2 py-1 text-sm font-semibold text-brand-navy transition hover:bg-brand-white">Volver a iniciar sesión</Link>
      </section>
    </main>
  );
}
