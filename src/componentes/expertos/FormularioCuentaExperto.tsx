"use client";

import Link from "next/link";
import { useState } from "react";
import { ArrowRight, Eye, EyeOff } from "lucide-react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { ConfirmarContrasena } from "@/componentes/autenticacion/ConfirmarContrasena";
import {
  esquemaFormularioRegistro,
  type FormularioRegistro,
} from "@/funcionalidades/autenticacion/esquemas/registro.schema";
import { registrarCuentaExperto } from "@/servicios/autenticacion.service";
import { ErrorApi } from "@/servicios/expertos.service";

const claseCampo =
  "grid gap-1.5 text-sm font-semibold text-brand-navy";
const claseEntrada =
  "min-h-12 w-full rounded-lg bg-brand-gray-50 px-3 font-normal text-brand-navy outline-none transition focus:ring-2 focus:ring-brand-amber";
export function FormularioCuentaExperto() {
  const [mensaje, setMensaje] = useState<string | null>(null);
  const [mostrarContrasena, setMostrarContrasena] = useState(false);
  const [errorApi, setErrorApi] = useState<string | null>(null);
  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<FormularioRegistro>({
    resolver: zodResolver(esquemaFormularioRegistro),
    defaultValues: {
      correo: "",
      contrasena: "",
      confirmar_contrasena: "",
      acepta_tratamiento_datos: false,
    },
  });

  async function crearCuenta(datos: FormularioRegistro) {
    setErrorApi(null);
    try {
      const resultado = await registrarCuentaExperto({
        correo: datos.correo,
        contrasena: datos.contrasena,
        acepta_tratamiento_datos: datos.acepta_tratamiento_datos,
      });
      reset();
      setMensaje(resultado);
    } catch (error: unknown) {
      setErrorApi(
        error instanceof ErrorApi
          ? error.message
          : "No se pudo crear tu cuenta. Intenta de nuevo.",
      );
    }
  }

  return (
    <section className="w-full">
      <h2 className="text-base font-semibold text-brand-navy">Cuenta de experto</h2>
      {mensaje ? (
        <div className="mt-4 rounded-lg border border-brand-amber bg-brand-white p-4 text-sm text-brand-navy" role="status">
          <p>{mensaje}</p>
          <Link className="mt-3 inline-block font-semibold underline" href="/reenviar-confirmacion">Solicitar otro enlace</Link>
        </div>
      ) : (
      <>
      <p className="mt-1 text-sm leading-6 text-brand-navy">
        Confirma tu correo para ingresar, completar tu perfil y adjuntar tus documentos.
      </p>

      <form className="mt-4 grid gap-3" noValidate onSubmit={handleSubmit(crearCuenta)}>
        <label className={claseCampo}>
          Correo electrónico *
          <input
            type="email"
            autoComplete="email"
            placeholder="nombre@correo.com"
            {...register("correo")}
            aria-invalid={Boolean(errors.correo)}
            className={claseEntrada}
          />
          {errors.correo && (
            <span className="font-normal text-red-700" role="alert">
              {errors.correo.message}
            </span>
          )}
        </label>

        <label className={claseCampo}>
          Contraseña *
          <span className="relative">
            <input
              type={mostrarContrasena ? "text" : "password"}
              autoComplete="new-password"
              placeholder="Crea una contraseña"
              {...register("contrasena", { deps: "confirmar_contrasena" })}
              aria-invalid={Boolean(errors.contrasena)}
              className={`${claseEntrada} pr-12`}
            />
            <button
              className="absolute right-2 top-1/2 grid h-9 w-9 -translate-y-1/2 place-items-center rounded text-brand-navy hover:bg-brand-gray-50 hover:text-brand-navy focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-brand-amber hover:text-brand-white"
              type="button"
              onClick={() => setMostrarContrasena((valor) => !valor)}
              aria-label={mostrarContrasena ? "Ocultar contraseña" : "Mostrar contraseña"}
              aria-pressed={mostrarContrasena}
            >
              {mostrarContrasena ? <EyeOff aria-hidden="true" size={20} /> : <Eye aria-hidden="true" size={20} />}
            </button>
          </span>
          <small className="font-normal text-brand-navy">
            Usa al menos 12 caracteres.
          </small>
          {errors.contrasena && (
            <span className="font-normal text-red-700" role="alert">
              {errors.contrasena.message}
            </span>
          )}
        </label>

        <ConfirmarContrasena error={errors.confirmar_contrasena?.message} register={register} />

        <label className="flex items-start gap-3 text-sm leading-6 text-brand-navy">
          <input
            type="checkbox"
            {...register("acepta_tratamiento_datos", {
              setValueAs: (valor: boolean) => valor === true,
            })}
            className="mt-1 h-4 w-4 accent-brand-amber"
          />
          <span>
            Acepto el tratamiento de mis datos personales para crear y
            administrar mi cuenta. *
            {errors.acepta_tratamiento_datos && (
              <span className="block text-red-700" role="alert">
                {errors.acepta_tratamiento_datos.message}
              </span>
            )}
          </span>
        </label>

        {errorApi && (
          <p className="rounded-lg border border-brand-amber bg-brand-white p-3 text-sm text-brand-navy" role="alert">
            {errorApi}
          </p>
        )}

        <button
          className="inline-flex min-h-12 w-full items-center justify-center gap-2 rounded-lg border border-brand-amber bg-brand-navy px-5 font-semibold text-brand-white transition hover:bg-brand-gray-50 hover:text-brand-navy focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-brand-amber disabled:cursor-wait disabled:opacity-60"
          type="submit"
          disabled={isSubmitting}
        >
          <span className="max-lg:sr-only">{isSubmitting ? "Creando cuenta..." : "Crear cuenta y continuar"}</span>
          <ArrowRight aria-hidden="true" size={18} />
        </button>
      </form>
      </>
      )}

      <p className="mt-4 text-sm text-brand-navy">
        ¿Ya tienes cuenta?{" "}
        <Link className="font-semibold text-brand-navy underline decoration-brand-amber" href="/acceso">
          Inicia sesión
        </Link>
      </p>
      {!mensaje && <p className="mt-3 text-sm text-brand-navy"><Link className="font-semibold text-brand-navy underline decoration-brand-amber" href="/reenviar-confirmacion">Reenviar confirmación</Link></p>}
    </section>
  );
}
