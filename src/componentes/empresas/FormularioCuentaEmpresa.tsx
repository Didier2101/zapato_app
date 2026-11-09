"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowRight, Eye, EyeOff } from "lucide-react";
import { useState } from "react";
import { useForm } from "react-hook-form";
import { ConfirmarContrasena } from "@/componentes/autenticacion/ConfirmarContrasena";
import {
  esquemaFormularioRegistro,
  type FormularioRegistro,
} from "@/funcionalidades/autenticacion/esquemas/registro.schema";
import { registrarCuentaEmpresa } from "@/servicios/empresas.service";
import { ErrorApi } from "@/servicios/expertos.service";
import { inicioSegunSesion } from "@/funcionalidades/autenticacion/rutas";

const claseEntrada =
  "min-h-12 w-full rounded-lg border border-slate-200 bg-white px-3 font-normal text-slate-900 outline-none transition focus:border-blue-500 focus:ring-4 focus:ring-blue-100 aria-[invalid=true]:border-red-600";

export function FormularioCuentaEmpresa() {
  const router = useRouter();
  const [mostrarContrasena, setMostrarContrasena] = useState(false);
  const [errorApi, setErrorApi] = useState<string | null>(null);
  const {
    register,
    handleSubmit,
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
      const usuario = await registrarCuentaEmpresa({
        correo: datos.correo,
        contrasena: datos.contrasena,
        acepta_tratamiento_datos: datos.acepta_tratamiento_datos,
      });
      if (usuario.rol !== "empresa") {
        setErrorApi("El servidor no creó una cuenta de empresa.");
        return;
      }
      router.replace(inicioSegunSesion(usuario));
      router.refresh();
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
      <h2 className="text-base font-semibold text-slate-900">Cuenta de empresa</h2>
      <p className="mt-1 text-sm leading-6 text-slate-500">
        Después de ingresar, completa los datos de tu empresa.
      </p>

      <form className="mt-4 grid gap-3" noValidate onSubmit={handleSubmit(crearCuenta)}>
        <label className="grid gap-1.5 text-sm font-semibold text-slate-700">
          Correo electrónico *
          <input
            autoComplete="email"
            className={claseEntrada}
            type="email"
            aria-invalid={Boolean(errors.correo)}
            {...register("correo")}
          />
          {errors.correo && (
            <span className="font-normal text-red-700" role="alert">
              {errors.correo.message}
            </span>
          )}
        </label>

        <label className="grid gap-1.5 text-sm font-semibold text-slate-700">
          Contraseña *
          <span className="relative">
            <input
              autoComplete="new-password"
              className={`${claseEntrada} pr-12`}
              type={mostrarContrasena ? "text" : "password"}
              aria-invalid={Boolean(errors.contrasena)}
              {...register("contrasena", { deps: "confirmar_contrasena" })}
            />
            <button
              aria-label={mostrarContrasena ? "Ocultar contraseña" : "Mostrar contraseña"}
              aria-pressed={mostrarContrasena}
              className="absolute right-2 top-1/2 grid h-9 w-9 -translate-y-1/2 place-items-center rounded-lg text-slate-500 transition hover:bg-slate-100 hover:text-blue-700 focus-visible:outline-2 focus-visible:outline-blue-600"
              onClick={() => setMostrarContrasena((mostrar) => !mostrar)}
              type="button"
            >
              {mostrarContrasena ? <EyeOff aria-hidden="true" size={20} /> : <Eye aria-hidden="true" size={20} />}
            </button>
          </span>
          <span className="font-normal text-slate-500">
            Debe tener al menos 12 caracteres.
          </span>
          {errors.contrasena && (
            <span className="font-normal text-red-700" role="alert">
              {errors.contrasena.message}
            </span>
          )}
        </label>

        <ConfirmarContrasena error={errors.confirmar_contrasena?.message} register={register} />

        <label className="flex items-start gap-3 text-sm leading-6 text-slate-600">
          <input
            className="mt-1 h-4 w-4 accent-blue-700"
            type="checkbox"
            {...register("acepta_tratamiento_datos")}
          />
          <span>
            Acepto el tratamiento de mis datos personales para crear y
            administrar la cuenta empresarial. *
            {errors.acepta_tratamiento_datos && (
              <span className="block text-red-700" role="alert">
                {errors.acepta_tratamiento_datos.message}
              </span>
            )}
          </span>
        </label>

        {errorApi && (
          <p
            className="rounded-lg border border-red-200 bg-red-50 p-3 text-sm text-red-800"
            role="alert"
          >
            {errorApi}
          </p>
        )}

        <button
          className="inline-flex min-h-12 items-center justify-center gap-2 rounded-lg bg-blue-600 px-5 font-semibold text-white transition hover:bg-blue-700 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-600 disabled:cursor-wait disabled:opacity-60"
          disabled={isSubmitting}
          type="submit"
        >
          <span className="max-lg:sr-only">{isSubmitting ? "Creando cuenta..." : "Crear cuenta e ingresar"}</span>
          <ArrowRight aria-hidden="true" size={18} />
        </button>
      </form>

      <p className="mt-4 text-sm text-slate-600">
        ¿Ya tienes cuenta?{" "}
        <Link className="font-semibold text-blue-700 underline" href="/acceso">
          Inicia sesión
        </Link>
      </p>
    </section>
  );
}
