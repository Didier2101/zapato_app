"use client";

import { useEffect, useState } from "react";
import { Plus, RefreshCw, Save, Trash2 } from "lucide-react";
import { z } from "zod";
import { zodResolver } from "@hookform/resolvers/zod";
import { Controller, useFieldArray, useForm } from "react-hook-form";
import { useCriterioActivoSwal } from "@/componentes/notificaciones/CriterioActivoSwal";
import { criterioActivoToast as toast } from "@/componentes/notificaciones/CriterioActivoToast";
import { EntradaDecimal } from "@/componentes/comercial/EntradaDecimal";
import type { ConfiguracionComercial } from "@/funcionalidades/comercial/esquemas";
import { formatoEntradaInicial, leerNumeroColombiano } from "@/funcionalidades/comercial/formato-numero";
import { consultarConfiguracionComercial, guardarConfiguracionComercial } from "@/servicios/administracion.service";
import { ErrorApi } from "@/servicios/expertos.service";

type DatosFormulario = {
  iva: string;
  rangos: { desde: string; porcentaje_empresa: string; porcentaje_experto: string }[];
};

const numeroFormulario = z.string().trim().min(1, "Ingresa un valor.")
  .transform((valor, contexto) => {
    const numero = leerNumeroColombiano(valor);
    if (!Number.isFinite(numero)) {
      contexto.addIssue({ code: "custom", message: "Ingresa un número válido." });
      return z.NEVER;
    }
    return numero;
  })
  .pipe(z.number());

const esquemaFormulario = z.object({
  iva: numeroFormulario,
  rangos: z.array(z.object({
    desde: numeroFormulario,
    porcentaje_empresa: numeroFormulario,
    porcentaje_experto: numeroFormulario,
  })).min(1, "Debe existir al menos un rango.").max(30, "No puedes agregar más de 30 rangos."),
}).superRefine((datos, ctx) => {
  if (datos.rangos[0]?.desde !== 0 || datos.rangos.some(
    (rango, i) => i > 0 && rango.desde <= datos.rangos[i - 1].desde,
  )) {
    ctx.addIssue({
      code: "custom",
      message: "El primer rango debe comenzar en cero y los siguientes deben ser ascendentes.",
      path: ["rangos"],
    });
  }
  if (datos.rangos.some(
    (rango) => rango.porcentaje_experto * (1 + datos.iva / 100) > 100,
  )) {
    ctx.addIssue({
      code: "custom",
      message: "La comisión del experto y su IVA no pueden superar el valor base.",
      path: ["rangos"],
    });
  }
});

type ValoresComerciales = z.input<typeof esquemaFormulario>;

function prepararFormulario(configuracion: ConfiguracionComercial): DatosFormulario {
  return {
    iva: formatoEntradaInicial(configuracion.iva),
    rangos: configuracion.rangos.map((rango) => ({
      desde: formatoEntradaInicial(rango.desde),
      porcentaje_empresa: formatoEntradaInicial(rango.porcentaje_empresa),
      porcentaje_experto: formatoEntradaInicial(rango.porcentaje_experto),
    })),
  };
}

export function ConfiguracionComercialPanel() {
  const [error, setError] = useState<string | null>(null);
  const [cargada, setCargada] = useState(false);
  const [intento, setIntento] = useState(0);
  const confirmar = useCriterioActivoSwal();
  const {
  control,
  handleSubmit,
  reset,
  formState: { errors, isSubmitting },
  } = useForm<ValoresComerciales, unknown, ConfiguracionComercial>({
  resolver: zodResolver(esquemaFormulario),
  defaultValues: { iva: "", rangos: [] },
  });
  const { fields, append, remove } = useFieldArray({ control, name: "rangos" });
  useEffect(() => {
  let vigente = true;
  consultarConfiguracionComercial().then((resultado) => {
    if (vigente) {
      reset(prepararFormulario(resultado));
      setCargada(true);
      setError(null);
    }
  }).catch((fallo: unknown) => {
    if (vigente) {
      setError(fallo instanceof ErrorApi ? fallo.message : "No se pudo cargar la configuración.");
      setCargada(false);
    }
  });
  return () => { vigente = false; };
  }, [intento, reset]);

  async function guardar(datos: ConfiguracionComercial) {
  if (!(await confirmar({
    titulo: "Actualizar configuración comercial",
    mensaje: "Cambiará las estimaciones y los candidatos elegibles de las necesidades publicadas. ¿Continuar?",
    confirmar: "Guardar",
  }))) return;
  try {
    const resultado = await guardarConfiguracionComercial(datos);
    reset(prepararFormulario(resultado));
    toast.success("Configuración comercial actualizada.");
  } catch (fallo: unknown) {
    toast.error(fallo instanceof ErrorApi ? fallo.message : "No se pudo guardar la configuración.");
  }
  }

  return <main className="mx-auto max-w-5xl px-5 py-10 sm:px-8">
    <h1 className="text-3xl font-semibold">Configuración comercial</h1>
    <p className="mt-3 text-slate-600">Define el IVA y los porcentajes sobre el valor base estimado del servicio. Son estimaciones, no cobros ni facturas; valida el tratamiento tributario antes de operar.</p>
    {error && <div role="alert" className="mt-5 rounded-xl bg-red-50 p-4 text-red-800">{error} <button type="button" aria-label="Reintentar" onClick={() => setIntento((i) => i + 1)} className="inline-flex items-center gap-2 font-semibold underline"><RefreshCw size={17} aria-hidden="true" /><span className="max-lg:sr-only">Reintentar</span></button></div>}
    {!cargada && !error && <p role="status" className="mt-5">Cargando configuración...</p>}
    {cargada && <form noValidate onSubmit={handleSubmit(guardar)} className="mt-6 grid gap-5 rounded-xl bg-brand-gray-50 p-6">
      <label className="grid gap-2 text-sm font-semibold">IVA sobre cada comisión (%)
        <Controller control={control} name="iva" render={({ field }) => <EntradaDecimal value={field.value} onChange={field.onChange} className="min-h-11 rounded-lg bg-brand-white px-3 text-brand-navy outline-none focus:ring-2 focus:ring-brand-amber" />} />
        {errors.iva && <span className="text-sm font-normal text-red-700" role="alert">{errors.iva.message}</span>}
      </label>
      <p className="text-sm text-slate-600">Cada rango se aplica al valor base completo desde su mínimo hasta antes del siguiente. El primero comienza en $0.</p>
      <p className="text-sm text-slate-600">Usa puntos para los miles y coma para los decimales, por ejemplo 1.250.000,34 o 10,5 %.</p>
      {fields.map((rango, indice) => <fieldset key={rango.id} className="grid gap-3 rounded-lg bg-brand-white p-4 sm:grid-cols-3">
        <legend className="px-1 text-sm font-semibold">Rango {indice + 1}</legend>
        <label className="grid gap-1 text-sm">Desde (COP)<Controller control={control} name={`rangos.${indice}.desde`} render={({ field }) => <EntradaDecimal disabled={indice === 0} value={field.value} onChange={field.onChange} className="min-h-11 rounded-lg bg-brand-gray-50 px-3 text-brand-navy outline-none focus:ring-2 focus:ring-brand-amber" />} />{errors.rangos?.[indice]?.desde && <span className="text-sm text-red-700" role="alert">{errors.rangos[indice]?.desde?.message}</span>}</label>
        <label className="grid gap-1 text-sm">Cargo empresa (%)<Controller control={control} name={`rangos.${indice}.porcentaje_empresa`} render={({ field }) => <EntradaDecimal value={field.value} onChange={field.onChange} className="min-h-11 rounded-lg bg-brand-gray-50 px-3 text-brand-navy outline-none focus:ring-2 focus:ring-brand-amber" />} />{errors.rangos?.[indice]?.porcentaje_empresa && <span className="text-sm text-red-700" role="alert">{errors.rangos[indice]?.porcentaje_empresa?.message}</span>}</label>
        <label className="grid gap-1 text-sm">Comisión experto (%)<Controller control={control} name={`rangos.${indice}.porcentaje_experto`} render={({ field }) => <EntradaDecimal value={field.value} onChange={field.onChange} className="min-h-11 rounded-lg bg-brand-gray-50 px-3 text-brand-navy outline-none focus:ring-2 focus:ring-brand-amber" />} />{errors.rangos?.[indice]?.porcentaje_experto && <span className="text-sm text-red-700" role="alert">{errors.rangos[indice]?.porcentaje_experto?.message}</span>}</label>
        {indice > 0 && <button type="button" aria-label={`Eliminar rango ${indice + 1}`} onClick={() => remove(indice)} className="inline-flex items-center gap-2 text-sm font-semibold text-red-700"><Trash2 size={17} aria-hidden="true" /><span className="max-lg:sr-only">Eliminar rango</span></button>}
      </fieldset>)}
      {(errors.rangos?.root?.message ?? errors.rangos?.message) && <p className="text-sm text-red-700" role="alert">{errors.rangos.root?.message ?? errors.rangos.message}</p>}
      <div className="flex flex-wrap gap-3">
        <button type="button" aria-label="Agregar rango" disabled={fields.length >= 30} onClick={() => append({ desde: "", porcentaje_empresa: "10", porcentaje_experto: "10" })} className="inline-flex min-h-11 items-center gap-2 rounded-lg border border-slate-300 px-4 font-semibold disabled:opacity-50"><Plus size={18} aria-hidden="true" /><span className="max-lg:sr-only">Agregar rango</span></button>
        <button type="submit" aria-label="Guardar configuración" disabled={isSubmitting} className="inline-flex min-h-11 items-center gap-2 rounded-lg border border-brand-amber bg-brand-navy px-4 font-semibold text-brand-white transition hover:bg-brand-gray-50 hover:text-brand-navy disabled:opacity-50"><Save size={18} aria-hidden="true" /><span className="max-lg:sr-only">{isSubmitting ? "Guardando..." : "Guardar configuración"}</span></button>
      </div>
    </form>}
  </main>;
}
