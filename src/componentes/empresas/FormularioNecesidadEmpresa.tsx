"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useMemo, useState } from "react";
import { Save } from "lucide-react";
import { z } from "zod";
import { Controller, useForm, useWatch } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { EntradaDecimal } from "@/componentes/comercial/EntradaDecimal";
import { formatoEntradaInicial, leerNumeroColombiano } from "@/funcionalidades/comercial/formato-numero";
import {
  esquemaCrearNecesidadEmpresa,
  type CrearNecesidadEmpresa,
  type NecesidadEmpresa,
} from "@/funcionalidades/empresas/esquemas/necesidad-empresa.schema";
import {
  actualizarNecesidadEmpresa,
  publicarNecesidadEmpresa,
} from "@/servicios/empresas.service";
import { ErrorApi } from "@/servicios/expertos.service";

type ValoresFormulario = {
  titulo: string;
  descripcion: string;
  requisitos_obligatorios: string;
  certificaciones_requeridas: string;
  experiencia_minima: string;
  requiere_tarjeta_profesional: boolean;
  fecha_inicio: string;
  tipo_duracion: "horas" | "dias";
  cantidad_duracion: string;
  hora_inicio: string;
  hora_fin: string;
  presupuesto_minimo: string;
  presupuesto_maximo: string;
};

const claseEntrada =
  "min-h-12 w-full rounded-lg border border-slate-200 bg-white px-3 text-slate-900 outline-none transition focus:border-blue-500 focus:ring-4 focus:ring-blue-100";

function valoresIniciales(necesidad?: NecesidadEmpresa): ValoresFormulario {
  return {
    titulo: necesidad?.titulo ?? "",
    descripcion: necesidad?.descripcion ?? "",
    requisitos_obligatorios:
      necesidad?.requisitos_obligatorios.join("\n") ?? "",
    certificaciones_requeridas:
      necesidad?.certificaciones_requeridas.join("\n") ?? "",
    experiencia_minima:
      necesidad?.experiencia_minima?.toString() ?? "",
    requiere_tarjeta_profesional:
      necesidad?.requiere_tarjeta_profesional ?? false,
    fecha_inicio: necesidad?.fecha_inicio ?? "",
    tipo_duracion: necesidad?.tipo_duracion === "dias" ? "dias" : "horas",
    cantidad_duracion: necesidad?.cantidad_duracion?.toString() ?? "1",
    hora_inicio: necesidad?.hora_inicio?.slice(0, 5) ?? "",
    hora_fin: necesidad?.hora_fin?.slice(0, 5) ?? "",
    presupuesto_minimo: formatoEntradaInicial(necesidad?.presupuesto_minimo),
    presupuesto_maximo: formatoEntradaInicial(necesidad?.presupuesto_maximo),
  };
}

function listaDesdeTexto(texto: string): string[] {
  return texto
    .split(/\r?\n/)
    .map((valor) => valor.trim())
    .filter(Boolean);
}

function numeroOpcional(valor: string): number | undefined {
  return valor.trim() ? Number(valor) : undefined;
}

function crearEsquemaFormulario(editando: boolean, fechaActual: string) {
  return z.object({
    titulo: z.string().trim().min(3, "Escribe un título de al menos 3 caracteres.").max(180),
    descripcion: z.string().trim().min(20, "Describe el problema en al menos 20 caracteres.").max(10000),
    requisitos_obligatorios: z.string().transform(listaDesdeTexto),
    certificaciones_requeridas: z.string().transform(listaDesdeTexto),
    experiencia_minima: z.string(),
    requiere_tarjeta_profesional: z.boolean(),
    fecha_inicio: z.string(),
    tipo_duracion: z.enum(["horas", "dias"]),
    cantidad_duracion: z.string().transform(Number),
    hora_inicio: z.string(),
    hora_fin: z.string(),
    presupuesto_minimo: z.string(),
    presupuesto_maximo: z.string(),
  }).transform((datos) => ({
    titulo: datos.titulo,
    descripcion: datos.descripcion,
    requisitos_obligatorios: datos.requisitos_obligatorios,
    certificaciones_requeridas: datos.certificaciones_requeridas,
    ...(numeroOpcional(datos.experiencia_minima) !== undefined
      ? { experiencia_minima: numeroOpcional(datos.experiencia_minima) }
      : {}),
    requiere_tarjeta_profesional: datos.requiere_tarjeta_profesional,
    fecha_inicio: datos.fecha_inicio,
    tipo_duracion: datos.tipo_duracion,
    cantidad_duracion: Number(datos.cantidad_duracion),
    hora_inicio: datos.hora_inicio,
    ...(datos.tipo_duracion === "dias" && datos.hora_fin
      ? { hora_fin: datos.hora_fin }
      : {}),
    ...(datos.presupuesto_minimo.trim()
      ? { presupuesto_minimo: leerNumeroColombiano(datos.presupuesto_minimo) }
      : {}),
    ...(datos.presupuesto_maximo.trim()
      ? { presupuesto_maximo: leerNumeroColombiano(datos.presupuesto_maximo) }
      : {}),
  })).pipe(esquemaCrearNecesidadEmpresa).superRefine((datos, contexto) => {
    if (!editando && datos.fecha_inicio < fechaActual) {
      contexto.addIssue({
        code: "custom",
        message: "La fecha de inicio no puede ser anterior a hoy.",
        path: ["fecha_inicio"],
      });
    }
  });
}

function mensajeError(error: unknown): string {
  return error instanceof ErrorApi
    ? error.message
    : "No se pudo guardar la necesidad. Intenta de nuevo.";
}

export function FormularioNecesidadEmpresa({
  necesidad,
  onGuardada,
}: {
  necesidad?: NecesidadEmpresa;
  onGuardada?: (necesidad: NecesidadEmpresa) => void;
}) {
  const router = useRouter();
  const [error, setError] = useState<string | null>(null);
  const [fechaActual] = useState(() => {
    const ahora = new Date();
    return `${ahora.getFullYear()}-${String(ahora.getMonth() + 1).padStart(2, "0")}-${String(ahora.getDate()).padStart(2, "0")}`;
  });
  const editando = necesidad !== undefined;
  const esquemaFormulario = useMemo(
    () => crearEsquemaFormulario(editando, fechaActual),
    [editando, fechaActual],
  );
  const {
    register,
    control,
    handleSubmit,
    setValue,
    formState: { errors, isSubmitting },
  } = useForm<
    z.input<typeof esquemaFormulario>,
    unknown,
    CrearNecesidadEmpresa
  >({
    resolver: zodResolver(esquemaFormulario),
    defaultValues: valoresIniciales(necesidad),
  });
  const tipoDuracion = useWatch({ control, name: "tipo_duracion" });
  const fechaInicio = useWatch({ control, name: "fecha_inicio" });
  const fechaMinima =
    editando && fechaInicio && fechaInicio < fechaActual
      ? fechaInicio
      : fechaActual;

  async function guardar(datosValidados: CrearNecesidadEmpresa) {
    setError(null);
    try {
      const guardada = editando
        ? await actualizarNecesidadEmpresa(necesidad.id, datosValidados)
        : await publicarNecesidadEmpresa(datosValidados);
      if (onGuardada) {
        onGuardada(guardada);
      } else {
        router.push(`/empresas/necesidades/${guardada.id}`);
      }
    } catch (fallo: unknown) {
      setError(mensajeError(fallo));
    }
  }

  return (
    <div className="mx-auto w-full max-w-4xl px-5 py-10 sm:px-8 sm:py-14">
      <Link
        className="text-sm font-semibold text-blue-700 underline underline-offset-2"
        href={
          necesidad
            ? `/empresas/necesidades/${necesidad.id}`
            : "/empresas/necesidades"
        }
      >
        {necesidad ? "Volver al detalle" : "Volver a mis necesidades"}
      </Link>
      <header className="mt-5">
        <p className="text-sm font-semibold text-blue-700">
          Gestión de necesidades
        </p>
        <h1 className="mt-2 text-4xl font-semibold tracking-[-0.04em] text-slate-950">
          {editando ? "Editar necesidad" : "Publicar una necesidad"}
        </h1>
        <p className="mt-3 leading-7 text-slate-600">
          Define el problema técnico, cuándo necesitas el servicio y el horario
          esperado. La ciudad corresponde a la registrada en el perfil de tu
          empresa.
        </p>
      </header>

      {error && (
        <p
          className="mt-6 rounded-lg border border-red-200 bg-red-50 p-4 text-sm text-red-800"
          role="alert"
        >
          {error}
        </p>
      )}

      <form
        className="mt-8 grid gap-5 rounded-2xl border border-slate-200 bg-white p-6 sm:p-8"
        noValidate
        onSubmit={handleSubmit(guardar)}
      >
        <label className="grid gap-2 text-sm font-semibold text-slate-700">
          Título *
          <input
            className={claseEntrada}
            maxLength={180}
            minLength={3}
            aria-invalid={Boolean(errors.titulo)}
            {...register("titulo")}
          />
          {errors.titulo && <span className="text-sm font-normal text-red-700" role="alert">{errors.titulo.message}</span>}
        </label>

        <label className="grid gap-2 text-sm font-semibold text-slate-700">
          Describe el problema y el resultado esperado *
          <textarea
            className={`${claseEntrada} min-h-32 py-3`}
            maxLength={10000}
            minLength={20}
            aria-invalid={Boolean(errors.descripcion)}
            {...register("descripcion")}
          />
          {errors.descripcion && <span className="text-sm font-normal text-red-700" role="alert">{errors.descripcion.message}</span>}
        </label>

        <div className="grid gap-5 rounded-xl border border-blue-100 bg-blue-50/50 p-4 sm:grid-cols-2">
          <label className="grid gap-2 text-sm font-semibold text-slate-700">
            Fecha de inicio *
            <input
              className={claseEntrada}
              min={fechaMinima}
              aria-invalid={Boolean(errors.fecha_inicio)}
              {...register("fecha_inicio")}
              type="date"
            />
            {errors.fecha_inicio && <span className="text-sm font-normal text-red-700" role="alert">{errors.fecha_inicio.message}</span>}
          </label>
          <label className="grid gap-2 text-sm font-semibold text-slate-700">
            Duración *
            <select
              className={claseEntrada}
              aria-invalid={Boolean(errors.tipo_duracion)}
              {...register("tipo_duracion", {
                onChange: () => {
                  setValue("cantidad_duracion", "1", { shouldValidate: true });
                  setValue("hora_fin", "", { shouldValidate: true });
                },
              })}
            >
              <option value="horas">Horas en una fecha</option>
              <option value="dias">Días consecutivos</option>
            </select>
            {errors.tipo_duracion && <span className="text-sm font-normal text-red-700" role="alert">{errors.tipo_duracion.message}</span>}
          </label>
          <label className="grid gap-2 text-sm font-semibold text-slate-700">
            Cantidad de {tipoDuracion === "horas" ? "horas" : "días"} *
            <input
              className={claseEntrada}
              max={tipoDuracion === "horas" ? 24 : 720}
              min={1}
              aria-invalid={Boolean(errors.cantidad_duracion)}
              type="number"
              {...register("cantidad_duracion")}
            />
            {errors.cantidad_duracion && <span className="text-sm font-normal text-red-700" role="alert">{errors.cantidad_duracion.message}</span>}
          </label>
          <label className="grid gap-2 text-sm font-semibold text-slate-700">
            Hora de inicio *
            <input
              className={claseEntrada}
              aria-invalid={Boolean(errors.hora_inicio)}
              {...register("hora_inicio")}
              type="time"
            />
            {errors.hora_inicio && <span className="text-sm font-normal text-red-700" role="alert">{errors.hora_inicio.message}</span>}
          </label>
          {tipoDuracion === "dias" && (
            <label className="grid gap-2 text-sm font-semibold text-slate-700 sm:col-span-2">
              Hora de finalización diaria *
              <input
                className={claseEntrada}
                aria-invalid={Boolean(errors.hora_fin)}
                {...register("hora_fin")}
                type="time"
              />
              {errors.hora_fin && <span className="text-sm font-normal text-red-700" role="alert">{errors.hora_fin.message}</span>}
            </label>
          )}
          <p className="text-xs leading-5 text-slate-600 sm:col-span-2">
            Para varios días se validan todos los días solicitados. El horario
            puede ser nocturno; la disponibilidad del experto se valida por día,
            no por franja horaria personalizada.
          </p>
        </div>

        <label className="grid gap-2 text-sm font-semibold text-slate-700">
          Requisitos indispensables
          <textarea
            className={`${claseEntrada} min-h-24 py-3`}
            placeholder="Un requisito por línea"
            aria-invalid={Boolean(errors.requisitos_obligatorios)}
            {...register("requisitos_obligatorios")}
          />
          {errors.requisitos_obligatorios && <span className="text-sm font-normal text-red-700" role="alert">{errors.requisitos_obligatorios.message}</span>}
        </label>

        <label className="grid gap-2 text-sm font-semibold text-slate-700">
          Certificaciones requeridas
          <textarea
            className={`${claseEntrada} min-h-24 py-3`}
            placeholder="Una certificación por línea"
            aria-invalid={Boolean(errors.certificaciones_requeridas)}
            {...register("certificaciones_requeridas")}
          />
          {errors.certificaciones_requeridas && <span className="text-sm font-normal text-red-700" role="alert">{errors.certificaciones_requeridas.message}</span>}
        </label>

        <div className="grid gap-5 sm:grid-cols-2">
          <label className="grid gap-2 text-sm font-semibold text-slate-700">
            Experiencia mínima (años)
            <input
              className={claseEntrada}
              max={70}
              min={0}
              type="number"
              aria-invalid={Boolean(errors.experiencia_minima)}
              {...register("experiencia_minima")}
            />
            {errors.experiencia_minima && <span className="text-sm font-normal text-red-700" role="alert">{errors.experiencia_minima.message}</span>}
          </label>
          <label className="flex items-center gap-3 self-end pb-3 text-sm font-semibold text-slate-700">
            <input
              className="h-4 w-4 accent-blue-700"
              type="checkbox"
              {...register("requiere_tarjeta_profesional")}
            />
            Exigir tarjeta profesional
          </label>
        </div>

        <div className="grid gap-5 sm:grid-cols-2">
          <label className="grid gap-2 text-sm font-semibold text-slate-700">
            Presupuesto total mínimo (COP)
            <Controller control={control} name="presupuesto_minimo" render={({ field }) => (
              <EntradaDecimal className={claseEntrada} onChange={field.onChange} value={field.value} />
            )} />
            {errors.presupuesto_minimo && <span className="text-sm font-normal text-red-700" role="alert">{errors.presupuesto_minimo.message}</span>}
          </label>
          <label className="grid gap-2 text-sm font-semibold text-slate-700">
            Presupuesto total máximo (COP)
            <Controller control={control} name="presupuesto_maximo" render={({ field }) => (
              <EntradaDecimal className={claseEntrada} onChange={field.onChange} value={field.value} />
            )} />
            {errors.presupuesto_maximo && <span className="text-sm font-normal text-red-700" role="alert">{errors.presupuesto_maximo.message}</span>}
          </label>
        </div>
        <p className="text-xs text-slate-600">Usa puntos para los miles y coma para los decimales, por ejemplo 1.250.000,34.</p>
        <p className="text-xs text-slate-600">El presupuesto total incluye honorarios, cargo de plataforma e IVA estimado sobre el cargo. Se usa para filtrar candidatos.</p>

        <button
          className="inline-flex min-h-12 items-center justify-center gap-2 rounded-lg bg-blue-700 px-5 font-semibold text-white transition hover:bg-blue-800 disabled:cursor-wait disabled:opacity-60"
          disabled={isSubmitting}
          type="submit"
        >
          <Save aria-hidden="true" size={18} /><span className="max-lg:sr-only">{isSubmitting
            ? "Guardando..."
            : editando
              ? "Guardar cambios"
              : "Publicar necesidad"}</span>
        </button>
      </form>
    </div>
  );
}
