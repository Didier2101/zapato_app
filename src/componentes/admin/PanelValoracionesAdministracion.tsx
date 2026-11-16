"use client";

import { useEffect, useState } from "react";
import { Check, Star, X } from "lucide-react";
import type {
  ComentarioPendiente,
  DisputaCompletadoPendiente,
} from "@/funcionalidades/valoraciones.schema";
import {
  decidirComentarioValoracion,
  decidirDisputaCompletado,
  listarComentariosValoracionesPendientes,
  listarDisputasCompletadoPendientes,
} from "@/servicios/administracion.service";
import { ErrorApi } from "@/servicios/expertos.service";

function mostrarError(error: unknown): string {
  return error instanceof ErrorApi
    ? error.message
    : "No se pudieron consultar las revisiones.";
}

function fechaLegible(fecha: string): string {
  return new Intl.DateTimeFormat("es-CO", {
    dateStyle: "medium",
    timeStyle: "short",
  }).format(new Date(fecha));
}

export function PanelValoracionesAdministracion() {
  const [comentarios, setComentarios] = useState<ComentarioPendiente[]>([]);
  const [disputas, setDisputas] = useState<DisputaCompletadoPendiente[]>([]);
  const [cargando, setCargando] = useState(true);
  const [procesando, setProcesando] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [mensaje, setMensaje] = useState<string | null>(null);

  async function cargar() {
    const [pendientes, reportes] = await Promise.all([
      listarComentariosValoracionesPendientes(),
      listarDisputasCompletadoPendientes(),
    ]);
    setComentarios(pendientes);
    setDisputas(reportes);
  }

  useEffect(() => {
    let vigente = true;
    Promise.all([
      listarComentariosValoracionesPendientes(),
      listarDisputasCompletadoPendientes(),
    ])
      .then(([pendientes, reportes]) => {
        if (!vigente) return;
        setComentarios(pendientes);
        setDisputas(reportes);
      })
      .catch((fallo: unknown) => {
        if (vigente) setError(mostrarError(fallo));
      })
      .finally(() => {
        if (vigente) setCargando(false);
      });
    return () => {
      vigente = false;
    };
  }, []);

  async function ejecutar(
    id: string,
    operacion: () => Promise<unknown>,
    exito: string,
  ) {
    setError(null);
    setMensaje(null);
    setProcesando(id);
    try {
      await operacion();
      await cargar();
      setMensaje(exito);
    } catch (fallo: unknown) {
      setError(mostrarError(fallo));
    } finally {
      setProcesando(null);
    }
  }

  return (
    <main className="mx-auto grid w-full max-w-6xl gap-6 px-5 py-8 sm:px-8 sm:py-12">
      <header>
        <p className="text-sm font-medium text-slate-500">Control de calidad</p>
        <h1 className="mt-1 text-3xl font-semibold tracking-tight text-slate-950">
          Valoraciones y reportes
        </h1>
        <p className="mt-2 text-sm text-slate-600">
          Revisa comentarios antes de publicarlos y resuelve desacuerdos sobre trabajos completados.
        </p>
      </header>

      {error && <p className="rounded-lg border border-red-200 p-4 text-sm text-red-800" role="alert">{error}</p>}
      {mensaje && <p className="rounded-lg border border-emerald-200 p-4 text-sm text-emerald-800" role="status">{mensaje}</p>}

      <section className="rounded-2xl border border-slate-200 bg-white p-5 sm:p-8">
        <h2 className="text-xl font-semibold text-slate-950">Comentarios por revisar</h2>
        {cargando ? (
          <p className="mt-4 text-sm text-slate-600" role="status">Cargando comentarios...</p>
        ) : comentarios.length ? (
          <ul className="mt-5 grid gap-4">
            {comentarios.map((comentario) => (
              <li className="rounded-xl border border-slate-200 p-4 sm:p-5" key={comentario.id}>
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div>
                    <h3 className="font-semibold text-slate-900">{comentario.experto}</h3>
                    <p className="mt-1 text-sm text-slate-600">{comentario.titulo_necesidad}</p>
                    <p className="mt-1 text-xs text-slate-500">{comentario.empresa} · {fechaLegible(comentario.creado_en)}</p>
                  </div>
                  <span className="inline-flex items-center gap-1 text-sm font-semibold text-slate-700">
                    <Star aria-hidden="true" className="fill-current text-yellow-400" size={17} />
                    {comentario.promedio.toFixed(1)} / 5
                  </span>
                </div>
                <blockquote className="mt-4 rounded-lg bg-slate-50 p-4 text-sm leading-6 text-slate-700">
                  {comentario.comentario}
                </blockquote>
                <p className="mt-2 text-xs text-slate-500">
                  {comentario.volveria_a_contratar ? "La empresa volvería a contratar al experto." : "La empresa no volvería a contratar al experto."}
                </p>
                <div className="mt-4 flex flex-wrap gap-2">
                  <button
                    className="inline-flex min-h-10 items-center gap-2 rounded-lg bg-emerald-700 px-4 text-sm font-semibold text-white hover:bg-emerald-800 disabled:opacity-50"
                    disabled={procesando !== null}
                    onClick={() => void ejecutar(
                      comentario.id,
                      () => decidirComentarioValoracion(comentario.id, true),
                      "Comentario aprobado y publicado.",
                    )}
                    type="button"
                  >
                    <Check aria-hidden="true" size={17} /> Aprobar comentario
                  </button>
                  <button
                    className="inline-flex min-h-10 items-center gap-2 rounded-lg border border-red-200 px-4 text-sm font-semibold text-red-700 hover:bg-red-50 disabled:opacity-50"
                    disabled={procesando !== null}
                    onClick={() => void ejecutar(
                      comentario.id,
                      () => decidirComentarioValoracion(comentario.id, false),
                      "Comentario rechazado; la puntuación se conserva.",
                    )}
                    type="button"
                  >
                    <X aria-hidden="true" size={17} /> Rechazar comentario
                  </button>
                  {procesando === comentario.id && <span className="self-center text-sm text-slate-500">Guardando...</span>}
                </div>
              </li>
            ))}
          </ul>
        ) : (
          <p className="mt-4 text-sm text-slate-600">No hay comentarios pendientes.</p>
        )}
      </section>

      <section className="rounded-2xl border border-slate-200 bg-white p-5 sm:p-8">
        <h2 className="text-xl font-semibold text-slate-950">Reportes de trabajo no completado</h2>
        {cargando ? (
          <p className="mt-4 text-sm text-slate-600" role="status">Cargando reportes...</p>
        ) : disputas.length ? (
          <ul className="mt-5 grid gap-4">
            {disputas.map((disputa) => (
              <li className="rounded-xl border border-slate-200 p-4 sm:p-5" key={disputa.coincidencia_id}>
                <h3 className="font-semibold text-slate-900">{disputa.titulo_necesidad}</h3>
                <p className="mt-1 text-sm text-slate-600">Experto: {disputa.experto} · Empresa: {disputa.empresa}</p>
                <p className="mt-1 text-xs text-slate-500">Reportado {fechaLegible(disputa.reportado_en)}</p>
                <blockquote className="mt-4 rounded-lg bg-slate-50 p-4 text-sm leading-6 text-slate-700">
                  {disputa.motivo}
                </blockquote>
                <div className="mt-4 flex flex-wrap gap-2">
                  <button
                    className="inline-flex min-h-10 items-center gap-2 rounded-lg bg-emerald-700 px-4 text-sm font-semibold text-white hover:bg-emerald-800 disabled:opacity-50"
                    disabled={procesando !== null}
                    onClick={() => void ejecutar(
                      disputa.coincidencia_id,
                      () => decidirDisputaCompletado(disputa.coincidencia_id, false),
                      "Reporte aceptado; la calificación quedó bloqueada.",
                    )}
                    type="button"
                  >
                    <Check aria-hidden="true" size={17} /> Aceptar reporte
                  </button>
                  <button
                    className="inline-flex min-h-10 items-center gap-2 rounded-lg border border-red-200 px-4 text-sm font-semibold text-red-700 hover:bg-red-50 disabled:opacity-50"
                    disabled={procesando !== null}
                    onClick={() => void ejecutar(
                      disputa.coincidencia_id,
                      () => decidirDisputaCompletado(disputa.coincidencia_id, true),
                      "Se confirmó el trabajo; la empresa podrá calificar cuando termine el plazo de 7 días.",
                    )}
                    type="button"
                  >
                    <X aria-hidden="true" size={17} /> Confirmar trabajo completado
                  </button>
                  {procesando === disputa.coincidencia_id && <span className="self-center text-sm text-slate-500">Guardando...</span>}
                </div>
              </li>
            ))}
          </ul>
        ) : (
          <p className="mt-4 text-sm text-slate-600">No hay reportes pendientes.</p>
        )}
      </section>
    </main>
  );
}
