"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowRight, Eye, EyeOff } from "lucide-react";
import { criterioActivoToast as toast } from "@/componentes/notificaciones/CriterioActivoToast";
import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import {
  esquemaInicioSesion,
  type InicioSesionFormulario as DatosInicioSesion,
} from "@/funcionalidades/autenticacion/esquemas/autenticacion.schema";
import { iniciarSesion } from "@/servicios/autenticacion.service";
import { ErrorApi } from "@/servicios/expertos.service";
import { inicioSegunSesion } from "@/funcionalidades/autenticacion/rutas";

export function FormularioInicioSesion() {
  const router = useRouter();
  const [errorApi, setErrorApi] = useState<string | null>(null);
  const [mostrarContrasena, setMostrarContrasena] = useState(false);
  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<DatosInicioSesion>({
    resolver: zodResolver(esquemaInicioSesion),
    defaultValues: { correo: "", contrasena: "" },
  });

  async function enviar(datos: DatosInicioSesion) {
    setErrorApi(null);
    try {
      const usuario = await iniciarSesion(datos);
      toast.success("Inicio de sesión exitoso");
      router.replace(inicioSegunSesion(usuario));
      router.refresh();
    } catch (error) {
      setErrorApi(
        error instanceof ErrorApi
          ? error.message
          : "Ocurrió un error inesperado al iniciar sesión.",
      );
    }
  }

  return (
    <section className="w-full max-w-md">
      <p className="text-xs font-bold uppercase tracking-[0.12em] text-brand-navy underline decoration-brand-amber underline-offset-4">Bienvenido a Criterio Activo</p>
      <h1 className="mt-2 text-3xl font-semibold tracking-[-0.04em] text-brand-navy">Iniciar sesión</h1>
      <p className="mt-2 text-sm leading-6 text-brand-navy">
        Ingresa con el correo y la contraseña de tu cuenta.
      </p>
      <form className="mt-5 grid gap-3" noValidate onSubmit={handleSubmit(enviar)}>
        <label className="grid gap-1.5 text-sm font-semibold text-brand-navy">
          Correo electrónico
          <input
            type="email"
            autoComplete="username"
            placeholder="nombre@empresa.com"
            {...register("correo")}
            aria-invalid={Boolean(errors.correo)}
            aria-describedby={errors.correo ? "error-correo-acceso" : undefined}
            className="min-h-12 w-full rounded-lg bg-brand-gray-50 px-3 font-normal text-brand-navy outline-none transition focus:ring-2 focus:ring-brand-amber"
          />
          {errors.correo && <span id="error-correo-acceso" className="text-sm font-normal text-brand-navy" role="alert">{errors.correo.message}</span>}
        </label>
        <div className="grid gap-1.5 text-sm font-semibold text-brand-navy">
          <label htmlFor="contrasena">Contraseña</label>
          <div className="relative">
            <input
              id="contrasena"
              type={mostrarContrasena ? "text" : "password"}
              autoComplete="current-password"
              placeholder="Ingresa tu contraseña"
              {...register("contrasena")}
              aria-invalid={Boolean(errors.contrasena)}
              aria-describedby={errors.contrasena ? "error-contrasena-acceso" : undefined}
              className="min-h-12 w-full rounded-lg bg-brand-gray-50 px-3 pr-12 font-normal text-brand-navy outline-none transition focus:ring-2 focus:ring-brand-amber"
            />
            <button
              className="absolute right-2 top-1/2 grid h-9 w-9 -translate-y-1/2 place-items-center rounded-lg text-brand-navy transition hover:bg-brand-amber hover:text-brand-white focus-visible:outline-2 focus-visible:outline-brand-amber"
              type="button"
              onClick={() => setMostrarContrasena((mostrar) => !mostrar)}
              aria-label={
                mostrarContrasena ? "Ocultar contraseña" : "Mostrar contraseña"
              }
              aria-pressed={mostrarContrasena}
            >
              {mostrarContrasena ? <EyeOff aria-hidden="true" size={20} /> : <Eye aria-hidden="true" size={20} />}
            </button>
          </div>
          {errors.contrasena && (
            <span id="error-contrasena-acceso" className="text-sm font-normal text-brand-navy" role="alert">{errors.contrasena.message}</span>
          )}
        </div>
        {errorApi && (
          <p className="rounded-lg border border-brand-amber bg-brand-white p-3 text-sm text-brand-navy" role="alert">
            {errorApi}
          </p>
        )}
        <button
          className="inline-flex min-h-12 w-full items-center justify-center gap-2 rounded-lg border border-brand-amber bg-brand-navy px-5 font-semibold text-brand-white transition hover:bg-brand-amber hover:text-brand-navy focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-navy disabled:cursor-wait disabled:opacity-60"
          type="submit"
          disabled={isSubmitting}
        >
          <span className="max-lg:sr-only">{isSubmitting ? "Ingresando..." : "Ingresar"}</span>
          <ArrowRight aria-hidden="true" size={18} />
        </button>
      </form>
      <p className="mt-4 text-sm text-brand-navy">
        ¿Aún no tienes cuenta?{" "}
        <Link className="font-semibold text-brand-navy underline decoration-brand-amber underline-offset-2" href="/registro">
          Crear una cuenta
        </Link>
      </p>
      <p className="mt-3 text-sm text-brand-navy"><Link className="font-semibold text-brand-navy underline decoration-brand-amber" href="/reenviar-confirmacion">Reenviar confirmación de experto</Link></p>
    </section>
  );
}
