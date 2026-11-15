"use client";

import Link from "next/link";
import { useCallback, useEffect, useState } from "react";
import { ArrowLeft, ArrowRight, RefreshCw, Send } from "lucide-react";
import type { FormEvent } from "react";
import { criterioActivoToast as toast } from "@/componentes/notificaciones/CriterioActivoToast";
import type { CursoExperto } from "@/funcionalidades/expertos/esquemas/cursos.schema";
import {
  consultarCursosExperto,
  evaluarCursoExperto,
} from "@/servicios/cursos-experto.service";
import { ErrorApi } from "@/servicios/expertos.service";
import { urlVideoYoutube } from "@/funcionalidades/cursos/youtube";

function mensajeError(error: unknown): string {
  return error instanceof ErrorApi
    ? error.message
    : "No se pudieron cargar los cursos.";
}

export function PanelCursosExperto({ cursoId }: { cursoId?: string }) {
  const [cursos, setCursos] = useState<CursoExperto[]>([]);
  const [respuestas, setRespuestas] = useState<Record<string, number[]>>({});
  const [cargando, setCargando] = useState(true);
  const [procesandoId, setProcesandoId] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [requiereAprobacion, setRequiereAprobacion] = useState(false);

  const cargarCursos = useCallback(async () => {
    setCargando(true);
    setError(null);
    setRequiereAprobacion(false);
    try {
      setCursos(await consultarCursosExperto());
    } catch (fallo) {
      setError(mensajeError(fallo));
      if (fallo instanceof ErrorApi && fallo.estadoHttp === 403) {
        setRequiereAprobacion(true);
      }
    } finally {
      setCargando(false);
    }
  }, []);

  useEffect(() => {
    let vigente = true;
    consultarCursosExperto()
      .then((resultado) => {
        if (vigente) setCursos(resultado);
      })
      .catch((fallo: unknown) => {
        if (!vigente) return;
        setError(mensajeError(fallo));
        if (fallo instanceof ErrorApi && fallo.estadoHttp === 403) {
          setRequiereAprobacion(true);
        }
      })
      .finally(() => {
        if (vigente) setCargando(false);
      });

    return () => {
      vigente = false;
    };
  }, []);

  async function enviarEvaluacion(evento: FormEvent<HTMLFormElement>, curso: CursoExperto) {
    evento.preventDefault();
    const seleccionadas = respuestas[curso.id] ?? [];
    if (seleccionadas.length !== curso.preguntas.length || seleccionadas.some((valor) => valor < 0)) {
      toast.error("Responde todas las preguntas antes de enviar.");
      return;
    }

    setProcesandoId(curso.id);
    try {
      const resultado = await evaluarCursoExperto(curso.id, seleccionadas);
      if (resultado.aprobada) {
        toast.success(`Curso aprobado con ${resultado.puntaje}%.`);
      } else {
        toast.error(
          `Obtuviste ${resultado.puntaje}%. Necesitas ${resultado.umbral_aprobacion}% para aprobar; puedes intentarlo de nuevo.`,
        );
      }
      setRespuestas((actuales) => ({ ...actuales, [curso.id]: [] }));
      await cargarCursos();
    } catch (fallo) {
      toast.error(mensajeError(fallo));
    } finally {
      setProcesandoId(null);
    }
  }

  const cursosCompletados = cursos.filter((curso) => curso.completado).length;
  const todosCompletados = cursos.length > 0 && cursosCompletados === cursos.length;
  const cursoSeleccionado = cursos.find((curso) => curso.id === cursoId);

  return (
    <main className="mx-auto w-full max-w-5xl px-5 py-8 sm:px-8 sm:py-12">
      <p className="text-xs font-bold uppercase tracking-[0.14em] text-blue-700">
        Mi espacio profesional / Formación
      </p>
      {cursoId && <Link href="/expertos/cursos" className="mt-4 inline-flex items-center gap-2 text-sm font-semibold text-blue-700"><ArrowLeft size={17} aria-hidden="true" /> Volver a mis cursos</Link>}
      <h1 className="mt-3 text-3xl font-semibold tracking-[-0.04em] text-slate-950 sm:text-4xl">
        Cursos obligatorios
      </h1>
      <p className="mt-3 max-w-3xl leading-7 text-slate-600">
        Completa cada curso y aprueba su evaluación con al menos 80%. Puedes
        volver a intentarlo sin límite. La formación es necesaria para terminar
        la activación de tu perfil.
      </p>

      {cargando && <p className="mt-8 text-slate-600" role="status">Cargando cursos...</p>}
      {!cargando && requiereAprobacion && (
        <section className="mt-8 rounded-xl border border-amber-200 bg-amber-50 p-6 text-amber-950">
          <h2 className="text-lg font-semibold">Los cursos aún están bloqueados</h2>
          <p className="mt-2 leading-7">{error}</p>
          <Link className="mt-4 inline-flex font-semibold text-blue-800 underline" href="/expertos/perfil">
            Volver a mi perfil
          </Link>
        </section>
      )}
      {!cargando && error && !requiereAprobacion && (
        <section className="mt-8 rounded-xl border border-red-200 bg-red-50 p-6 text-red-800" role="alert">
          <p>{error}</p>
          <button className="mt-4 inline-flex items-center gap-2 font-semibold underline" type="button" onClick={() => void cargarCursos()}>
            <RefreshCw aria-hidden="true" size={17} /><span className="max-lg:sr-only">Intentar de nuevo</span>
          </button>
        </section>
      )}
      {!cargando && !error && cursos.length === 0 && (
        <section className="mt-8 rounded-xl border border-slate-200 bg-white p-6">
          <h2 className="text-lg font-semibold text-slate-950">Aún no hay cursos publicados</h2>
          <p className="mt-2 leading-7 text-slate-600">
            El administrador publicará aquí los cursos obligatorios para todos los expertos.
          </p>
        </section>
      )}
      {!cargando && cursos.length > 0 && (
        <>
          {!cursoId && <section className="mt-8 rounded-xl border border-slate-200 bg-white p-5">
            <div className="flex items-center justify-between gap-4">
              <h2 className="font-semibold text-slate-900">Avance de formación</h2>
              <span className="text-sm font-semibold text-blue-800">
                {cursosCompletados} de {cursos.length}
              </span>
            </div>
            <div
              className="mt-3 h-2 overflow-hidden rounded-full bg-slate-200"
              role="progressbar"
              aria-label="Avance de cursos obligatorios"
              aria-valuemin={0}
              aria-valuemax={cursos.length}
              aria-valuenow={cursosCompletados}
            >
              <div
                className="h-full rounded-full bg-blue-700 transition-[width]"
                style={{ width: `${(cursosCompletados / cursos.length) * 100}%` }}
              />
            </div>
            {todosCompletados && (
              <p className="mt-3 text-sm font-medium text-emerald-800" role="status">
                Formación obligatoria completada.
              </p>
            )}
          </section>}

          <div className="mt-6 grid gap-5">
            {cursoId && !cursoSeleccionado && !error && (
              <p role="alert" className="rounded-xl border border-amber-200 bg-amber-50 p-5 text-amber-900">No se encontró este curso publicado.</p>
            )}
            {!cursoId && cursos.map((curso) => (
              <article className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-7" key={curso.id}>
                <span className={`rounded-full px-3 py-1 text-xs font-semibold ${curso.completado ? "bg-emerald-50 text-emerald-800" : "bg-blue-50 text-blue-800"}`}>
                  {curso.completado ? "Completado" : "Pendiente"}
                </span>
                <h2 className="mt-3 text-xl font-semibold text-slate-950">{curso.titulo}</h2>
                <p className="mt-2 leading-7 text-slate-600">{curso.descripcion}</p>
                <Link href={`/expertos/cursos/${curso.id}`} className="mt-5 inline-flex min-h-11 items-center gap-2 rounded-lg bg-blue-700 px-4 text-sm font-semibold text-white hover:bg-blue-800">
                  <ArrowRight size={18} aria-hidden="true" /> {curso.completado ? "Ver curso" : "Realizar curso"}
                </Link>
              </article>
            ))}
            {cursoSeleccionado && [cursoSeleccionado].map((curso) => (
              <article className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-7" key={curso.id}>
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div>
                    <span className={`rounded-full px-3 py-1 text-xs font-semibold ${curso.completado ? "bg-emerald-50 text-emerald-800" : "bg-blue-50 text-blue-800"}`}>
                      {curso.completado ? "Completado" : "Pendiente"}
                    </span>
                    <h2 className="mt-3 text-xl font-semibold text-slate-950">{curso.titulo}</h2>
                    <p className="mt-2 leading-7 text-slate-600">{curso.descripcion}</p>
                  </div>
                  {curso.puntaje !== null && (
                    <p className="text-sm text-slate-600">
                      Último puntaje: <strong>{curso.puntaje}%</strong> · {curso.intentos} intentos
                    </p>
                  )}
                </div>

                <section className="mt-6 grid gap-4 border-t border-slate-100 pt-5">
                  <h3 className="font-semibold text-slate-900">Contenido</h3>
                  {curso.lecciones.map((leccion, indice) => (
                    <article className="rounded-lg bg-slate-50 p-4" key={`${curso.id}-${indice}`}>
                      <h4 className="font-semibold text-slate-800">{indice + 1}. {leccion.titulo}</h4>
                      <p className="mt-2 whitespace-pre-wrap text-sm leading-7 text-slate-700">{leccion.contenido}</p>
                      {leccion.video_url && (urlVideoYoutube(leccion.video_url) ? (
                        <div className="mt-4 aspect-video overflow-hidden rounded-lg bg-slate-900">
                          <iframe
                            className="h-full w-full"
                            src={urlVideoYoutube(leccion.video_url) ?? undefined}
                            title={`Video: ${leccion.titulo}`}
                            loading="lazy"
                            referrerPolicy="strict-origin-when-cross-origin"
                            allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
                            allowFullScreen
                          />
                        </div>
                      ) : <p role="alert" className="mt-3 text-sm text-red-700">El enlace de video no es válido. Contacta a administración.</p>)}
                    </article>
                  ))}
                </section>

                <form className="mt-6 grid gap-5 border-t border-slate-100 pt-5" onSubmit={(evento) => void enviarEvaluacion(evento, curso)}>
                  <div>
                    <h3 className="font-semibold text-slate-900">Evaluación</h3>
                    <p className="mt-1 text-sm text-slate-600">
                      Debes obtener al menos {curso.umbral_aprobacion}% para completar este curso.
                    </p>
                  </div>
                  {curso.preguntas.map((pregunta, indicePregunta) => (
                    <fieldset className="grid gap-2" key={`${curso.id}-pregunta-${indicePregunta}`}>
                      <legend className="font-medium leading-6 text-slate-800">
                        {indicePregunta + 1}. {pregunta.pregunta}
                      </legend>
                      {pregunta.opciones.map((opcion, indiceOpcion) => (
                        <label className="flex items-start gap-3 rounded-lg border border-slate-200 p-3 text-sm text-slate-700 hover:bg-slate-50" key={indiceOpcion}>
                          <input
                            className="mt-0.5"
                            type="radio"
                            name={`${curso.id}-pregunta-${indicePregunta}`}
                            value={indiceOpcion}
                            checked={respuestas[curso.id]?.[indicePregunta] === indiceOpcion}
                            disabled={curso.completado || procesandoId === curso.id}
                            onChange={() => setRespuestas((actuales) => {
                              const actualesCurso = [...(actuales[curso.id] ?? Array(curso.preguntas.length).fill(-1))];
                              actualesCurso[indicePregunta] = indiceOpcion;
                              return { ...actuales, [curso.id]: actualesCurso };
                            })}
                          />
                          <span>{opcion}</span>
                        </label>
                      ))}
                    </fieldset>
                  ))}
                  {!curso.completado && (
                    <button
                      className="inline-flex min-h-11 items-center justify-center gap-2 justify-self-start rounded-lg bg-blue-700 px-5 text-sm font-semibold text-white hover:bg-blue-800 disabled:cursor-wait disabled:opacity-50"
                      type="submit"
                      disabled={procesandoId === curso.id}
                    >
                      <Send aria-hidden="true" size={18} /><span className="max-lg:sr-only">{procesandoId === curso.id ? "Evaluando..." : "Enviar evaluación"}</span>
                    </button>
                  )}
                </form>
              </article>
            ))}
          </div>
        </>
      )}
    </main>
  );
}

