"use client";

import { useEffect, useState } from "react";
import { Flag, Star } from "lucide-react";
import { EstrellasValoracion } from "@/componentes/valoraciones/EstrellasValoracion";
import type {
  ResumenCalificaciones,
  TrabajoCompletadoExperto,
} from "@/funcionalidades/valoraciones.schema";
import {
  consultarMisValoraciones,
  consultarTrabajosCompletadosExperto,
  reportarTrabajoNoCompletado,
} from "@/servicios/perfil-experto.service";
import { ErrorApi } from "@/servicios/expertos.service";

function mostrarError(error: unknown): string {
  return error instanceof ErrorApi
    ? error.message
    : "No se pudieron cargar las valoraciones.";
}

function fechaLegible(fecha: string): string {
  return new Intl.DateTimeFormat("es-CO", { dateStyle: "long" }).format(
    new Date(fecha),
  );
}

export function PanelValoracionesExperto() {
  const [resumen, setResumen] = useState<ResumenCalificaciones | null>(null);
  const [trabajos, setTrabajos] = useState<TrabajoCompletadoExperto[]>([]);
  const [motivos, setMotivos] = useState<Record<string, string>>({});
  const [enviando, setEnviando] = useState<string | null>(null);
  const [cargando, setCargando] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [mensaje, setMensaje] = useState<string | null>(null);

  useEffect(() => {
    let vigente = true;
    Promise.all([
      consultarMisValoraciones(),
      consultarTrabajosCompletadosExperto(),
    ])
      .then(([calificaciones, trabajosCompletados]) => {
        if (!vigente) return;
        setResumen(calificaciones);
        setTrabajos(trabajosCompletados);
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

  async function reportar(coincidenciaId: string) {
    setError(null);
    setMensaje(null);
    setEnviando(coincidenciaId);
    try {
      const actualizada = await reportarTrabajoNoCompletado(
        coincidenciaId,
        motivos[coincidenciaId] ?? "",
      );
      setTrabajos((actuales) =>
        actuales.map((trabajo) =>
          trabajo.coincidencia_id === coincidenciaId ? actualizada : trabajo,
        ),
      );
      setMensaje("Reporte enviado. La calificación quedará pausada hasta que administración lo revise.");
    } catch (fallo: unknown) {
      setError(mostrarError(fallo));
    } finally {
      setEnviando(null);
    }
  }

  if (cargando) {
    return <main className="mx-auto max-w-6xl px-5 py-12 text-brand-navy" role="status">Cargando tus valoraciones...</main>;
  }

  if (error && !resumen) {
    return <main className="mx-auto max-w-3xl px-5 py-12"><p className="rounded-xl border border-red-200 p-4 text-red-800" role="alert">{error}</p></main>;
  }

  return (
    <main className="mx-auto grid w-full max-w-6xl gap-6 px-5 py-8 sm:px-8 sm:py-12">
      <header>
        <p className="text-xs font-bold uppercase tracking-[0.14em] text-brand-amber">Reputación profesional</p>
        <h1 className="mt-2 text-3xl font-semibold text-brand-navy">Mis valoraciones</h1>
        <p className="mt-2 text-sm leading-6 text-brand-navy">
          Revisa las evaluaciones de empresas y los trabajos que han marcado como completados.
        </p>
      </header>

      {error && <p className="rounded-lg border border-red-200 p-4 text-sm text-red-800" role="alert">{error}</p>}
      {mensaje && <p className="rounded-lg border border-emerald-200 p-4 text-sm text-emerald-800" role="status">{mensaje}</p>}

      <section className="rounded-2xl border border-slate-200 bg-brand-white p-5 sm:p-8">
        <h2 className="text-xl font-semibold text-brand-navy">Tu puntuación</h2>
        <div className="mt-4 flex flex-wrap items-center gap-x-4 gap-y-2">
          <EstrellasValoracion
            cantidad={resumen?.cantidad ?? 0}
            puntuacion={resumen?.promedio ?? null}
            tamano={24}
          />
          <span className="text-sm text-slate-600">
            {resumen?.cantidad ?? 0} {resumen?.cantidad === 1 ? "evaluación" : "evaluaciones"}
          </span>
          {resumen?.porcentaje_recontratacion !== null && resumen?.porcentaje_recontratacion !== undefined && (
            <span className="inline-flex items-center gap-1 text-sm text-slate-600">
              <Star aria-hidden="true" className="fill-current text-yellow-400" size={16} />
              {Math.round(resumen.porcentaje_recontratacion)}% volvería a contratarte
            </span>
          )}
        </div>

        {resumen?.cantidad ? (
          <dl className="mt-6 grid gap-3 sm:grid-cols-2">
            {[
              ["Calidad del trabajo", resumen.calidad_trabajo],
              ["Cumplimiento y puntualidad", resumen.cumplimiento],
              ["Comunicación", resumen.comunicacion],
              ["Profesionalismo y preparación", resumen.profesionalismo],
            ].map(([etiqueta, puntuacion]) => (
              <div className="flex items-center justify-between gap-3 border-t border-slate-100 py-3" key={etiqueta}>
                <dt className="text-sm text-slate-700">{etiqueta}</dt>
                <dd className="flex items-center gap-1 text-sm font-semibold text-brand-navy">
                  <Star aria-hidden="true" className="fill-current text-yellow-400" size={15} />
                  {typeof puntuacion === "number" ? puntuacion.toFixed(1) : "—"}
                </dd>
              </div>
            ))}
          </dl>
        ) : (
          <p className="mt-4 text-sm text-slate-600">
            Aún no tienes calificaciones. El promedio aparecerá cuando una empresa evalúe un trabajo completado.
          </p>
        )}
      </section>

      <section className="rounded-2xl border border-slate-200 bg-brand-white p-5 sm:p-8">
        <h2 className="text-xl font-semibold text-brand-navy">Comentarios aprobados</h2>
        {resumen?.resenas.length ? (
          <ul className="mt-4 grid gap-4">
            {resumen.resenas.map((resena, indice) => (
              <li className="rounded-xl border border-slate-200 p-4" key={`${resena.creado_en}-${indice}`}>
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <EstrellasValoracion cantidad={1} puntuacion={resena.promedio} tamano={16} />
                  <time className="text-xs text-slate-500" dateTime={resena.creado_en}>{fechaLegible(resena.creado_en)}</time>
                </div>
                <p className="mt-3 whitespace-pre-wrap text-sm leading-6 text-slate-700">{resena.comentario}</p>
                <p className="mt-2 text-xs text-slate-500">
                  {resena.volveria_a_contratar ? "La empresa volvería a contratarte." : "La empresa no indicó que volvería a contratarte."}
                </p>
              </li>
            ))}
          </ul>
        ) : (
          <p className="mt-3 text-sm text-slate-600">No tienes comentarios aprobados todavía.</p>
        )}
      </section>

      <section className="rounded-2xl border border-slate-200 bg-brand-white p-5 sm:p-8">
        <h2 className="text-xl font-semibold text-brand-navy">Trabajos marcados como completados</h2>
        <p className="mt-2 text-sm leading-6 text-slate-600">
          Tienes 7 días para reportar si un trabajo no terminó. Mientras administración lo revisa, la empresa no podrá enviar una calificación.
        </p>
        {trabajos.length ? (
          <ul className="mt-5 grid gap-4">
            {trabajos.map((trabajo) => (
              <li className="rounded-xl border border-slate-200 p-4" key={trabajo.coincidencia_id}>
                <h3 className="font-semibold text-brand-navy">{trabajo.titulo}</h3>
                <p className="mt-1 text-xs text-slate-500">Marcado como completado el {fechaLegible(trabajo.completado_en)}</p>
                <p className="mt-1 text-xs text-slate-500">
                  El plazo para reportar termina el {fechaLegible(trabajo.calificar_desde)}.
                </p>
                {trabajo.estado_disputa === "pendiente" ? (
                  <p className="mt-3 text-sm text-amber-800" role="status">
                    Reporte pendiente de revisión: {trabajo.motivo_disputa}
                  </p>
                ) : trabajo.estado_disputa === "rechazada" ? (
                  <p className="mt-3 text-sm text-slate-600">
                    Administración confirmó la finalización del trabajo.
                  </p>
                ) : !trabajo.puede_reportar ? (
                  <p className="mt-3 text-sm text-slate-600">
                    El plazo de 7 días para reportar desacuerdos terminó.
                  </p>
                ) : (
                  <div className="mt-4 grid gap-3">
                    <label className="grid gap-2 text-sm font-medium text-slate-700">
                      ¿Por qué el trabajo no está completado?
                      <textarea
                        className="min-h-24 rounded-lg bg-brand-gray-50 p-3 text-sm text-brand-navy outline-none focus:ring-2 focus:ring-brand-amber"
                        maxLength={1000}
                        minLength={10}
                        onChange={(evento) =>
                          setMotivos((actuales) => ({
                            ...actuales,
                            [trabajo.coincidencia_id]: evento.target.value,
                          }))
                        }
                        value={motivos[trabajo.coincidencia_id] ?? ""}
                      />
                    </label>
                    <button
                      className="inline-flex min-h-10 items-center justify-center gap-2 rounded-lg border border-amber-300 px-4 text-sm font-semibold text-amber-900 hover:bg-amber-50 disabled:opacity-50 sm:justify-self-start"
                      disabled={
                        enviando !== null ||
                        (motivos[trabajo.coincidencia_id] ?? "").trim().length < 10
                      }
                      onClick={() => void reportar(trabajo.coincidencia_id)}
                      type="button"
                    >
                      <Flag aria-hidden="true" size={17} />
                      {enviando === trabajo.coincidencia_id ? "Enviando reporte..." : "Reportar desacuerdo"}
                    </button>
                  </div>
                )}
              </li>
            ))}
          </ul>
        ) : (
          <p className="mt-3 text-sm text-slate-600">No tienes trabajos pendientes de calificación.</p>
        )}
      </section>
    </main>
  );
}
