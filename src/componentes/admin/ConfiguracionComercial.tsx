"use client";

import { useEffect, useState, type FormEvent } from "react";
import { Plus, RefreshCw, Save, Trash2 } from "lucide-react";
import { useCriterioActivoSwal } from "@/componentes/notificaciones/CriterioActivoSwal";
import { criterioActivoToast as toast } from "@/componentes/notificaciones/CriterioActivoToast";
import { EntradaDecimal } from "@/componentes/comercial/EntradaDecimal";
import { type ConfiguracionComercial } from "@/funcionalidades/comercial/esquemas";
import { formatoEntradaInicial, leerNumeroColombiano } from "@/funcionalidades/comercial/formato-numero";
import { consultarConfiguracionComercial, guardarConfiguracionComercial } from "@/servicios/administracion.service";
import { ErrorApi } from "@/servicios/expertos.service";

type DatosFormulario = {
  iva: string;
  rangos: { desde: string; porcentaje_empresa: string; porcentaje_experto: string }[];
};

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
  const [datos, setDatos] = useState<DatosFormulario | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [guardando, setGuardando] = useState(false);
  const [intento, setIntento] = useState(0);
  const confirmar = useCriterioActivoSwal();
  useEffect(() => {
    let vigente = true;
    consultarConfiguracionComercial().then((resultado) => {
      if (vigente) { setDatos(prepararFormulario(resultado)); setError(null); }
    }).catch((fallo: unknown) => {
      if (vigente) setError(fallo instanceof ErrorApi ? fallo.message : "No se pudo cargar la configuración.");
    });
    return () => { vigente = false; };
  }, [intento]);

  async function guardar(evento: FormEvent<HTMLFormElement>) {
    evento.preventDefault();
    if (!datos || !(await confirmar({
      titulo: "Actualizar configuración comercial",
      mensaje: "Cambiará las estimaciones y los candidatos elegibles de las necesidades publicadas. ¿Continuar?",
      confirmar: "Guardar",
    }))) return;
    setGuardando(true);
    try {
      const resultado = await guardarConfiguracionComercial({
        iva: leerNumeroColombiano(datos.iva),
        rangos: datos.rangos.map((rango) => ({
          desde: leerNumeroColombiano(rango.desde),
          porcentaje_empresa: leerNumeroColombiano(rango.porcentaje_empresa),
          porcentaje_experto: leerNumeroColombiano(rango.porcentaje_experto),
        })),
      });
      setDatos(prepararFormulario(resultado));
      toast.success("Configuración comercial actualizada.");
    } catch (fallo: unknown) {
      toast.error(fallo instanceof ErrorApi ? fallo.message : "No se pudo guardar la configuración.");
    } finally { setGuardando(false); }
  }

  return <main className="mx-auto max-w-5xl px-5 py-10 sm:px-8">
    <h1 className="text-3xl font-semibold">Configuración comercial</h1>
    <p className="mt-3 text-slate-600">Define el IVA y los porcentajes sobre el valor base estimado del servicio. Son estimaciones, no cobros ni facturas; valida el tratamiento tributario antes de operar.</p>
    {error && <div role="alert" className="mt-5 rounded-xl bg-red-50 p-4 text-red-800">{error} <button type="button" aria-label="Reintentar" onClick={() => setIntento((i) => i + 1)} className="inline-flex items-center gap-2 font-semibold underline"><RefreshCw size={17} aria-hidden="true" /><span className="max-lg:sr-only">Reintentar</span></button></div>}
    {!datos && !error && <p role="status" className="mt-5">Cargando configuración...</p>}
    {datos && <form onSubmit={(evento) => void guardar(evento)} className="mt-6 grid gap-5 rounded-xl border border-slate-200 bg-white p-6">
      <label className="grid gap-2 text-sm font-semibold">IVA sobre cada comisión (%)
        <EntradaDecimal required value={datos.iva} onChange={(valor) => setDatos({ ...datos, iva: valor })} className="min-h-11 rounded-lg border border-slate-300 px-3" />
      </label>
      <p className="text-sm text-slate-600">Cada rango se aplica al valor base completo desde su mínimo hasta antes del siguiente. El primero comienza en $0.</p>
      <p className="text-sm text-slate-600">Usa puntos para los miles y coma para los decimales, por ejemplo 1.250.000,34 o 10,5 %.</p>
      {datos.rangos.map((rango, indice) => <fieldset key={indice} className="grid gap-3 rounded-lg border border-slate-200 p-4 sm:grid-cols-3">
        <legend className="px-1 text-sm font-semibold">Rango {indice + 1}</legend>
        <label className="grid gap-1 text-sm">Desde (COP)<EntradaDecimal required disabled={indice === 0} value={rango.desde} onChange={(valor) => setDatos({ ...datos, rangos: datos.rangos.map((r, i) => i === indice ? { ...r, desde: valor } : r) })} className="min-h-11 rounded-lg border border-slate-300 px-3" /></label>
        <label className="grid gap-1 text-sm">Cargo empresa (%)<EntradaDecimal required value={rango.porcentaje_empresa} onChange={(valor) => setDatos({ ...datos, rangos: datos.rangos.map((r, i) => i === indice ? { ...r, porcentaje_empresa: valor } : r) })} className="min-h-11 rounded-lg border border-slate-300 px-3" /></label>
        <label className="grid gap-1 text-sm">Comisión experto (%)<EntradaDecimal required value={rango.porcentaje_experto} onChange={(valor) => setDatos({ ...datos, rangos: datos.rangos.map((r, i) => i === indice ? { ...r, porcentaje_experto: valor } : r) })} className="min-h-11 rounded-lg border border-slate-300 px-3" /></label>
        {indice > 0 && <button type="button" aria-label={`Eliminar rango ${indice + 1}`} onClick={() => setDatos({ ...datos, rangos: datos.rangos.filter((_, i) => i !== indice) })} className="inline-flex items-center gap-2 text-sm font-semibold text-red-700"><Trash2 size={17} aria-hidden="true" /><span className="max-lg:sr-only">Eliminar rango</span></button>}
      </fieldset>)}
      <div className="flex flex-wrap gap-3">
        <button type="button" aria-label="Agregar rango" disabled={datos.rangos.length >= 30} onClick={() => setDatos({ ...datos, rangos: [...datos.rangos, { desde: "", porcentaje_empresa: "10", porcentaje_experto: "10" }] })} className="inline-flex min-h-11 items-center gap-2 rounded-lg border border-slate-300 px-4 font-semibold disabled:opacity-50"><Plus size={18} aria-hidden="true" /><span className="max-lg:sr-only">Agregar rango</span></button>
        <button type="submit" aria-label="Guardar configuración" disabled={guardando} className="inline-flex min-h-11 items-center gap-2 rounded-lg bg-blue-700 px-4 font-semibold text-white disabled:opacity-50"><Save size={18} aria-hidden="true" /><span className="max-lg:sr-only">{guardando ? "Guardando..." : "Guardar configuración"}</span></button>
      </div>
    </form>}
  </main>;
}

