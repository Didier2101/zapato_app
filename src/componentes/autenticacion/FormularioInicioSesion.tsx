"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowRight, Eye, EyeOff } from "lucide-react";
import { zapatoToast as toast } from "@/componentes/notificaciones/ZapatoToast";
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
      <p className="text-xs font-bold uppercase tracking-[0.12em] text-blue-600">Bienvenido a Zapatero</p>
      <h1 className="mt-2 text-3xl font-semibold tracking-[-0.04em] text-slate-950">Iniciar sesión</h1>
      <p className="mt-2 text-sm leading-6 text-slate-500">
        Ingresa con el correo y la contraseña de tu cuenta.
      </p>
      <form className="mt-5 grid gap-3" noValidate onSubmit={handleSubmit(enviar)}>
        <label className="grid gap-1.5 text-sm font-semibold text-slate-700">
          Correo electrónico
          <input
            type="email"
            autoComplete="username"
            {...register("correo")}
            aria-invalid={Boolean(errors.correo)}
            aria-describedby={errors.correo ? "error-correo-acceso" : undefined}
            className="min-h-12 w-full rounded-lg border border-slate-200 bg-white px-3 font-normal text-slate-900 outline-none transition focus:border-blue-500 focus:ring-4 focus:ring-blue-100 aria-[invalid=true]:border-red-600"
          />
          {errors.correo && <span id="error-correo-acceso" className="text-sm font-normal text-red-700" role="alert">{errors.correo.message}</span>}
        </label>
        <div className="grid gap-1.5 text-sm font-semibold text-slate-700">
          <label htmlFor="contrasena">Contraseña</label>
          <div className="relative">
            <input
              id="contrasena"
              type={mostrarContrasena ? "text" : "password"}
              autoComplete="current-password"
              {...register("contrasena")}
              aria-invalid={Boolean(errors.contrasena)}
              aria-describedby={errors.contrasena ? "error-contrasena-acceso" : undefined}
              className="min-h-12 w-full rounded-lg border border-slate-200 bg-white px-3 pr-12 font-normal text-slate-900 outline-none transition focus:border-blue-500 focus:ring-4 focus:ring-blue-100 aria-[invalid=true]:border-red-600"
            />
            <button
              className="absolute right-2 top-1/2 grid h-9 w-9 -translate-y-1/2 place-items-center rounded-lg text-slate-500 transition hover:bg-slate-100 hover:text-blue-700 focus-visible:outline-2 focus-visible:outline-blue-600"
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
            <span id="error-contrasena-acceso" className="text-sm font-normal text-red-700" role="alert">{errors.contrasena.message}</span>
          )}
        </div>
        {errorApi && (
          <p className="rounded-lg border border-red-200 bg-red-50 p-3 text-sm text-red-800" role="alert">
            {errorApi}
          </p>
        )}
        <button
          className="inline-flex min-h-12 w-full items-center justify-center gap-2 rounded-lg bg-blue-600 px-5 font-semibold text-white transition hover:bg-blue-700 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-600 disabled:cursor-wait disabled:opacity-60"
          type="submit"
          disabled={isSubmitting}
        >
          <span className="max-lg:sr-only">{isSubmitting ? "Ingresando..." : "Ingresar"}</span>
          <ArrowRight aria-hidden="true" size={18} />
        </button>
      </form>
      <p className="mt-4 text-sm text-slate-600">
        ¿Aún no tienes cuenta?{" "}
        <Link className="font-semibold text-blue-700 underline underline-offset-2" href="/registro">
          Crear una cuenta
        </Link>
      </p>
      <p className="mt-3 text-sm text-slate-600"><Link className="font-semibold text-blue-700 underline" href="/reenviar-confirmacion">Reenviar confirmación de experto</Link></p>
    </section>
  );
}
