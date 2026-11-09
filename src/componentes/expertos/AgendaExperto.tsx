"use client";

import Link from "next/link";
import { useQuery } from "@tanstack/react-query";
import { CalendarClock, MapPin, RefreshCw } from "lucide-react";
import { IndicadorCarga } from "@/componentes/navegacion/IndicadorCarga";
import { ErrorApi } from "@/servicios/expertos.service";
import { consultarOportunidadesExperto } from "@/servicios/oportunidades-experto.service";

function mostrarFecha(fecha: string | null): string {
  if (!fecha) return "Fecha por definir";
  const valor = new Date(`${fecha}T00:00:00`);
  return Number.isNaN(valor.getTime())
    ? fecha
    : new Intl.DateTimeFormat("es-CO", { dateStyle: "long" }).format(valor);
}

export function AgendaExperto() {
  const consulta = useQuery({ queryKey: ["experto", "agenda"], queryFn: consultarOportunidadesExperto });
  if (consulta.isPending) return <IndicadorCarga mensaje="Cargando tu agenda..." />;
  if (consulta.isError) {
    return (
      <section role="alert" className="rounded-xl border border-red-200 bg-red-50 p-5 text-red-800">
        <p>{consulta.error instanceof ErrorApi ? consulta.error.message : "No se pudo cargar tu agenda."}</p>
        {consulta.error instanceof ErrorApi && consulta.error.estadoHttp === 401 ? (
          <Link href="/acceso" className="mt-4 inline-block font-semibold underline">Iniciar sesión</Link>
        ) : (
          <button type="button" aria-label="Reintentar cargar agenda" onClick={() => void consulta.refetch()} className="mt-4 inline-flex min-h-10 items-center gap-2 font-semibold underline">
            <RefreshCw aria-hidden="true" size={17} /><span className="max-lg:sr-only">Intentar de nuevo</span>
          </button>
        )}
      </section>
    );
  }
  const resultado = consulta.data;
  const intereses = resultado.oportunidades
    .filter((oportunidad) => oportunidad.seleccionada)
    .sort((a, b) => (a.fecha_inicio ?? "9999").localeCompare(b.fecha_inicio ?? "9999"));

  return (
    <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm sm:p-8">
      <h2 className="text-2xl font-semibold text-slate-950">Intereses recibidos</h2>
      <p className="mt-2 text-sm leading-6 text-slate-600">
        Aquí aparecen las oportunidades compatibles en las que una empresa mostró interés. Son fechas y lugares propuestos, no capacitaciones ni servicios confirmados. La lista depende de tu disponibilidad y los filtros actuales, y no es un historial completo. La dirección y los datos de contacto permanecen reservados.
      </p>
      {!resultado.habilitado ? (
        <div className="mt-6 rounded-xl bg-amber-50 p-5 text-sm text-amber-950" role="status">
          <p>No podemos mostrar intereses mientras no estés habilitado para recibir oportunidades.</p>
          <p className="mt-2">{resultado.mensaje}</p>
        </div>
      ) : intereses.length === 0 ? (
        <p className="mt-6 rounded-xl bg-slate-50 p-5 text-sm text-slate-600">
          No hay intereses disponibles para mostrar en este momento.
        </p>
      ) : (
        <ul className="mt-6 grid gap-4">
          {intereses.map((oportunidad) => (
            <li key={oportunidad.necesidad_id} className="rounded-xl border border-slate-200 p-5">
              <span className="rounded-full bg-amber-50 px-3 py-1 text-xs font-semibold text-amber-800">Interés pendiente · No confirmado</span>
              <h3 className="mt-3 text-lg font-semibold capitalize text-slate-950">{oportunidad.titulo}</h3>
              <p className="mt-3 flex items-center gap-2 text-sm text-slate-600">
                <CalendarClock aria-hidden="true" size={17} />
                {mostrarFecha(oportunidad.fecha_inicio)}
                {" · "}
                {oportunidad.hora_inicio ? oportunidad.hora_inicio.slice(0, 5) : "Horario por definir"}
                {oportunidad.hora_inicio && oportunidad.hora_fin && ` a ${oportunidad.hora_fin.slice(0, 5)}`}
              </p>
              <p className="mt-2 flex items-center gap-2 text-sm text-slate-600">
                <MapPin aria-hidden="true" size={17} /><span className="capitalize">{oportunidad.ciudad || "Lugar por definir"}</span>
              </p>
              <p className="mt-2 text-sm text-slate-600">
                Duración propuesta: {oportunidad.cantidad_duracion && oportunidad.tipo_duracion
                  ? `${oportunidad.cantidad_duracion} ${oportunidad.tipo_duracion}`
                  : "Por definir"}
              </p>
            </li>
          ))}
        </ul>
      )}
      <Link href="/expertos/oportunidades" className="mt-6 inline-block text-sm font-semibold text-blue-700 underline">Ver detalle de oportunidades</Link>
    </section>
  );
}
