"use client";

import Link from "next/link";
import { useCallback, useEffect, useState } from "react";
import { ArrowLeft, ArrowRight, RefreshCw, Send } from "lucide-react";
import { z } from "zod";
import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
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

function FormularioEvaluacionCurso({
  curso,
  procesando,
  onEnviar,
}: {
  curso: CursoExperto;
  procesando: boolean;
  onEnviar: (respuestas: number[]) => Promise<boolean>;
}) {
  const esquemaIndiceRespuesta = z
    .union([
      z.number().int(),
      z.string().regex(/^\d+$/).transform(Number),
    ])
    .pipe(z.number().int().min(0, "Selecciona una respuesta."));
  const esquemaRespuestas = z.object({
    respuestas: z
      .array(esquemaIndiceRespuesta)
      .length(curso.preguntas.length, "Responde todas las preguntas."),
  });
  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<
    z.input<typeof esquemaRespuestas>,
    unknown,
    z.output<typeof esquemaRespuestas>
  >({
    resolver: zodResolver(esquemaRespuestas),
    defaultValues: { respuestas: Array(curso.preguntas.length).fill(-1) },
  });

  async function enviar(datos: z.output<typeof esquemaRespuestas>) {
    if (await onEnviar(datos.respuestas)) {
      reset({ respuestas: Array(curso.preguntas.length).fill(-1) });
    }
  }

  return (
    <form className="mt-6 grid gap-5 border-t border-brand-amber pt-5" noValidate onSubmit={handleSubmit(enviar)}>
      <div>
        <h3 className="font-semibold text-brand-navy">Evaluación</h3>
        <p className="mt-1 text-sm text-brand-navy">
          Debes obtener al menos {curso.umbral_aprobacion}% para completar este curso.
        </p>
      </div>
      {curso.preguntas.map((pregunta, indicePregunta) => (
        <fieldset className="grid gap-2" key={`${curso.id}-pregunta-${indicePregunta}`}>
          <legend className="font-medium leading-6 text-brand-navy">
            {indicePregunta + 1}. {pregunta.pregunta}
          </legend>
          {pregunta.opciones.map((opcion, indiceOpcion) => (
            <label className="flex items-start gap-3 rounded-lg bg-brand-white p-3 text-sm text-brand-navy transition hover:bg-brand-gray-50" key={indiceOpcion}>
              <input
                className="mt-0.5"
                type="radio"
                value={indiceOpcion}
                disabled={curso.completado || procesando || isSubmitting}
                {...register(`respuestas.${indicePregunta}`)}
              />
              <span>{opcion}</span>
            </label>
          ))}
          {errors.respuestas?.[indicePregunta]?.message && (
            <p className="text-sm text-red-700" role="alert">
              {errors.respuestas[indicePregunta]?.message}
            </p>
          )}
        </fieldset>
      ))}
      {!curso.completado && (
        <button
          className="inline-flex min-h-11 w-full items-center justify-center gap-2 justify-self-center rounded-lg border border-brand-amber bg-brand-navy px-5 text-sm font-semibold text-brand-white hover:bg-brand-gray-50 hover:text-brand-navy focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-amber disabled:cursor-wait disabled:opacity-50 sm:w-auto sm:justify-self-start"
          type="submit"
          disabled={procesando || isSubmitting}
        >
          <Send aria-hidden="true" size={18} /><span className="max-lg:sr-only">{procesando || isSubmitting ? "Evaluando..." : "Enviar evaluación"}</span>
        </button>
      )}
    </form>
  );
}

export function PanelCursosExperto({ cursoId }: { cursoId?: string }) {
  const [cursos, setCursos] = useState<CursoExperto[]>([]);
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

  async function enviarEvaluacion(curso: CursoExperto, seleccionadas: number[]): Promise<boolean> {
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
      await cargarCursos();
      return true;
    } catch (fallo) {
      toast.error(mensajeError(fallo));
      return false;
    } finally {
      setProcesandoId(null);
    }
  }

  const cursosCompletados = cursos.filter((curso) => curso.completado).length;
  const todosCompletados = cursos.length > 0 && cursosCompletados === cursos.length;
  const cursoSeleccionado = cursos.find((curso) => curso.id === cursoId);

  return (
    <main className="mx-auto w-full max-w-5xl px-4 py-8 sm:px-8 sm:py-12">
      <p className="text-center text-xs font-bold uppercase tracking-[0.14em] text-brand-amber sm:text-left">
        Mi espacio profesional / Formación
      </p>
      {cursoId && <div className="mt-4 text-center sm:text-left"><Link href="/expertos/cursos" className="inline-flex items-center gap-2 text-sm font-semibold text-brand-amber"><ArrowLeft size={17} aria-hidden="true" /> Volver a mis cursos</Link></div>}
      <h1 className="mt-3 text-center text-3xl font-semibold tracking-[-0.04em] text-brand-navy sm:text-left sm:text-4xl">
        Cursos obligatorios
      </h1>
      <p className="mx-auto mt-3 max-w-3xl text-center leading-7 text-brand-navy sm:mx-0 sm:text-left">
        Completa cada curso y aprueba su evaluación con al menos 80%. Puedes
        volver a intentarlo sin límite. La formación es necesaria para terminar
        la activación de tu perfil.
      </p>

      {cargando && <p className="mt-8 text-brand-navy" role="status">Cargando cursos...</p>}
      {!cargando && requiereAprobacion && (
        <section className="mt-8 rounded-xl bg-brand-gray-50 p-6 text-brand-navy">
          <h2 className="text-lg font-semibold">Los cursos aún están bloqueados</h2>
          <p className="mt-2 leading-7">{error}</p>
          <Link className="mt-4 inline-flex font-semibold text-brand-amber underline" href="/expertos/perfil">
            Volver a mi perfil
          </Link>
        </section>
      )}
      {!cargando && error && !requiereAprobacion && (
        <section className="mt-8 rounded-xl bg-brand-gray-50 p-6 text-brand-navy" role="alert">
          <p>{error}</p>
          <button className="mt-4 inline-flex items-center gap-2 font-semibold underline" type="button" onClick={() => void cargarCursos()}>
            <RefreshCw aria-hidden="true" size={17} /><span className="max-lg:sr-only">Intentar de nuevo</span>
          </button>
        </section>
      )}
      {!cargando && !error && cursos.length === 0 && (
        <section className="mt-8 rounded-xl bg-brand-gray-50 p-6">
          <h2 className="text-lg font-semibold text-brand-navy">Aún no hay cursos publicados</h2>
          <p className="mt-2 leading-7 text-brand-navy">
            El administrador publicará aquí los cursos obligatorios para todos los expertos.
          </p>
        </section>
      )}
      {!cargando && cursos.length > 0 && (
        <>
          {!cursoId && <section className="mt-8 rounded-xl bg-brand-gray-50 p-5">
            <div className="flex flex-col items-center justify-between gap-2 text-center sm:flex-row sm:text-left">
              <h2 className="font-semibold text-brand-navy">Avance de formación</h2>
              <span className="text-sm font-semibold text-brand-amber">
                {cursosCompletados} de {cursos.length}
              </span>
            </div>
            <div
              className="mt-3 h-2 overflow-hidden rounded-full bg-brand-gray-50"
              role="progressbar"
              aria-label="Avance de cursos obligatorios"
              aria-valuemin={0}
              aria-valuemax={cursos.length}
              aria-valuenow={cursosCompletados}
            >
              <div
                className="h-full rounded-full bg-brand-navy transition-[width]"
                style={{ width: `${(cursosCompletados / cursos.length) * 100}%` }}
              />
            </div>
            {todosCompletados && (
              <p className="mt-3 text-sm font-medium text-brand-navy" role="status">
                Formación obligatoria completada.
              </p>
            )}
          </section>}

          <div className="mt-6 grid gap-5">
            {cursoId && !cursoSeleccionado && !error && (
              <p role="alert" className="rounded-xl bg-brand-gray-50 p-5 text-brand-navy">No se encontró este curso publicado.</p>
            )}
            {!cursoId && cursos.map((curso) => (
              <article className="rounded-2xl bg-brand-gray-50 p-5 sm:p-7" key={curso.id}>
                <span className={`rounded-full px-3 py-1 text-xs font-semibold ${curso.completado ? "bg-brand-gray-50 text-brand-navy" : "bg-brand-gray-50 text-brand-amber"}`}>
                  {curso.completado ? "Completado" : "Pendiente"}
                </span>
                <h2 className="mt-3 text-center text-xl font-semibold text-brand-navy sm:text-left">{curso.titulo}</h2>
                <p className="mt-2 leading-7 text-brand-navy">{curso.descripcion}</p>
                <Link href={`/expertos/cursos/${curso.id}`} className="mt-5 inline-flex min-h-11 w-full items-center justify-center gap-2 rounded-lg border border-brand-amber bg-brand-navy px-4 text-sm font-semibold text-brand-white hover:bg-brand-gray-50 hover:text-brand-navy focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-brand-amber sm:w-auto">
                  <ArrowRight size={18} aria-hidden="true" /> {curso.completado ? "Ver curso" : "Realizar curso"}
                </Link>
              </article>
            ))}
            {cursoSeleccionado && [cursoSeleccionado].map((curso) => (
              <article className="rounded-2xl bg-brand-gray-50 p-5 sm:p-7" key={curso.id}>
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div className="min-w-0 text-center sm:text-left">
                    <span className={`rounded-full px-3 py-1 text-xs font-semibold ${curso.completado ? "bg-brand-gray-50 text-brand-navy" : "bg-brand-gray-50 text-brand-amber"}`}>
                      {curso.completado ? "Completado" : "Pendiente"}
                    </span>
                    <h2 className="mt-3 break-words text-xl font-semibold text-brand-navy">{curso.titulo}</h2>
                    <p className="mt-2 leading-7 text-brand-navy">{curso.descripcion}</p>
                  </div>
                  {curso.puntaje !== null && (
                    <p className="text-sm text-brand-navy">
                      Último puntaje: <strong>{curso.puntaje}%</strong> · {curso.intentos} intentos
                    </p>
                  )}
                </div>

                <section className="mt-6 grid gap-4 border-t border-brand-amber pt-5">
                  <h3 className="font-semibold text-brand-navy">Contenido</h3>
                  {curso.lecciones.map((leccion, indice) => (
                    <article className="rounded-lg bg-brand-gray-50 p-4" key={`${curso.id}-${indice}`}>
                      <h4 className="font-semibold text-brand-navy">{indice + 1}. {leccion.titulo}</h4>
                      <p className="mt-2 whitespace-pre-wrap text-sm leading-7 text-brand-navy">{leccion.contenido}</p>
                      {leccion.video_url && (urlVideoYoutube(leccion.video_url) ? (
                        <div className="mt-4 aspect-video overflow-hidden rounded-lg border border-brand-amber bg-brand-navy">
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
                      ) : <p role="alert" className="mt-3 text-sm text-brand-navy">El enlace de video no es válido. Contacta a administración.</p>)}
                    </article>
                  ))}
                </section>

                <FormularioEvaluacionCurso
                  curso={curso}
                  procesando={procesandoId === curso.id}
                  onEnviar={(respuestas) => enviarEvaluacion(curso, respuestas)}
                />
              </article>
            ))}
          </div>
        </>
      )}
    </main>
  );
}
