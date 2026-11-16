"use client";

import { Save, FilePenLine } from "lucide-react";
import { zodResolver } from "@hookform/resolvers/zod";
import { useState } from "react";
import { useForm } from "react-hook-form";
import type { z } from "zod";
import {
  esquemaBorradorPerfilEmpresa,
  esquemaDatosPerfilEmpresa,
  type PerfilEmpresa,
} from "@/funcionalidades/empresas/esquemas/perfil-empresa.schema";
import {
  guardarBorradorPerfilEmpresa,
  guardarPerfilEmpresa,
} from "@/servicios/empresas.service";
import { ErrorApi } from "@/servicios/expertos.service";

type DatosPerfil = z.infer<typeof esquemaDatosPerfilEmpresa>;

const claseEntrada =
  "min-h-12 w-full rounded-lg bg-brand-gray-50 px-3 font-normal text-brand-navy outline-none transition focus:ring-2 focus:ring-brand-amber aria-[invalid=true]:ring-2 aria-[invalid=true]:ring-red-300";

const sectoresEmpresa = [
  "Alimentos y bebidas",
  "Agroindustria",
  "Manufactura industrial",
  "Laboratorios y control de calidad",
  "Farmacéutica y cosmética",
] as const;

type Props = {
  perfilInicial: PerfilEmpresa;
  onCompletado: (perfil: PerfilEmpresa) => void;
};

export function FormularioPerfilEmpresa({
  perfilInicial,
  onCompletado,
}: Props) {
  const [errorApi, setErrorApi] = useState<string | null>(null);
  const [guardandoBorrador, setGuardandoBorrador] = useState(false);
  const [borradorGuardado, setBorradorGuardado] = useState(false);
  const {
    register,
    handleSubmit,
    getValues,
    setError: setErrorCampo,
    clearErrors,
    formState: { errors, isSubmitting },
  } = useForm<DatosPerfil>({
    resolver: zodResolver(esquemaDatosPerfilEmpresa),
    defaultValues: {
      razon_social: perfilInicial.razon_social ?? "",
      nit: perfilInicial.nit ?? "",
      sector: perfilInicial.sector ?? "",
      ciudad: perfilInicial.ciudad ?? "",
      direccion: perfilInicial.direccion ?? "",
      nombre_contacto: perfilInicial.nombre_contacto ?? "",
      telefono_contacto: perfilInicial.telefono_contacto ?? "",
    },
  });

  async function completarPerfil(datos: DatosPerfil) {
    setErrorApi(null);
    try {
      const perfil = await guardarPerfilEmpresa(datos);
      if (!perfil.perfil_completo) {
        throw new ErrorApi("No se pudo completar el perfil de empresa.");
      }
      onCompletado(perfil);
    } catch (error: unknown) {
      setErrorApi(
        error instanceof ErrorApi
          ? error.message
          : "No se pudieron guardar los datos. Intenta de nuevo.",
      );
    }
  }

  async function guardarBorrador() {
    setErrorApi(null);
    setBorradorGuardado(false);
    clearErrors();
    const borrador = esquemaBorradorPerfilEmpresa.safeParse(getValues());
    if (!borrador.success) {
      const campos: (keyof DatosPerfil)[] = [
        "razon_social",
        "nit",
        "sector",
        "ciudad",
        "direccion",
        "nombre_contacto",
        "telefono_contacto",
      ];
      for (const incidencia of borrador.error.issues) {
        const campo = campos.find((nombre) => nombre === incidencia.path[0]);
        if (campo) {
          setErrorCampo(campo, {
            type: "zod",
            message: incidencia.message,
          });
        }
      }
      return;
    }
    setGuardandoBorrador(true);
    try {
      await guardarBorradorPerfilEmpresa(borrador.data);
      setBorradorGuardado(true);
    } catch (error: unknown) {
      setErrorApi(
        error instanceof ErrorApi
          ? error.message
          : "No se pudo guardar el borrador. Intenta de nuevo.",
      );
    } finally {
      setGuardandoBorrador(false);
    }
  }

  function campo(
    nombre: keyof DatosPerfil,
    etiqueta: string,
    opciones: { type?: string; placeholder?: string } = {},
  ) {
    const errorCampo = errors[nombre];
    return (
      <label className="grid gap-2 text-sm font-semibold text-slate-700" key={nombre}>
        {etiqueta} *
        <input
          className={claseEntrada}
          type={opciones.type ?? "text"}
          placeholder={opciones.placeholder}
          aria-invalid={Boolean(errorCampo)}
          {...register(nombre)}
        />
        {errorCampo && (
          <span className="font-normal text-red-700" role="alert">
            {errorCampo.message}
          </span>
        )}
      </label>
    );
  }

  return (
    <section className="mx-auto w-full max-w-3xl rounded-2xl bg-brand-gray-50 p-6 sm:p-9">
      <p className="text-sm font-medium text-slate-500">Perfil de empresa</p>
      <h2 className="mt-2 text-3xl font-semibold tracking-[-0.04em] text-slate-950">
        Completa los datos de tu empresa
      </h2>
      <p className="mt-3 leading-7 text-slate-600">
        Para publicar necesidades presenciales necesitamos la ubicación de tu
        empresa y los datos básicos de contacto.
      </p>

      <form className="mt-7 grid gap-5" noValidate onSubmit={handleSubmit(completarPerfil)}>
        <div className="grid gap-5 sm:grid-cols-2">
          {campo("razon_social", "Razón social")}
          {campo("nit", "NIT", { placeholder: "900123456-7" })}
          <label className="grid gap-2 text-sm font-semibold text-slate-700">
            Sector económico *
            <select
              className={claseEntrada}
              aria-invalid={Boolean(errors.sector)}
              {...register("sector")}
            >
              <option value="">Selecciona el sector de tu empresa</option>
              {sectoresEmpresa.map((sector) => (
                <option key={sector} value={sector}>
                  {sector}
                </option>
              ))}
            </select>
            {errors.sector && (
              <span className="font-normal text-red-700" role="alert">
                {errors.sector.message}
              </span>
            )}
          </label>
          {campo("ciudad", "Ciudad")}
          {campo("direccion", "Dirección", {
            placeholder: "Dirección de prestación del servicio",
          })}
          {campo("nombre_contacto", "Persona de contacto")}
          {campo("telefono_contacto", "Teléfono de contacto", { type: "tel" })}
        </div>

        <p className="rounded-lg bg-brand-white p-4 text-sm leading-6 text-brand-navy">
          La ciudad se utilizará para recomendar expertos locales. La dirección
          y los datos de contacto de tu empresa son privados y no se mostrarán
          en las recomendaciones.
        </p>
        <p className="text-xs leading-5 text-slate-500">
          Validamos el formato del NIT, pero no consultamos su existencia ante la DIAN.
        </p>

        {borradorGuardado && (
          <p className="text-sm text-emerald-800" role="status">
            Borrador guardado. Puedes continuar más adelante desde tu cuenta.
          </p>
        )}
        {errorApi && (
          <p
            className="rounded-lg border border-red-200 bg-red-50 p-3 text-sm text-red-800"
            role="alert"
          >
            {errorApi}
          </p>
        )}

        <button
          className="inline-flex min-h-12 items-center justify-center gap-2 rounded-lg border border-brand-amber bg-brand-navy px-5 font-semibold text-brand-white transition hover:bg-brand-gray-50 hover:text-brand-navy disabled:cursor-wait disabled:opacity-60"
          disabled={isSubmitting || guardandoBorrador}
          type="submit"
        >
          <Save aria-hidden="true" size={18} /><span className="max-lg:sr-only">{isSubmitting ? "Guardando perfil..." : "Completar perfil"}</span>
        </button>
        <button
          className="inline-flex min-h-11 items-center justify-center gap-2 rounded-lg border border-brand-amber bg-brand-white px-5 text-sm font-semibold text-brand-navy transition hover:bg-brand-gray-50 disabled:cursor-wait disabled:opacity-60"
          disabled={isSubmitting || guardandoBorrador}
          onClick={() => void guardarBorrador()}
          type="button"
        >
          <FilePenLine aria-hidden="true" size={18} /><span className="max-lg:sr-only">{guardandoBorrador ? "Guardando borrador..." : "Guardar borrador y continuar después"}</span>
        </button>
      </form>
    </section>
  );
}
