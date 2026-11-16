"use client";

import { Pencil, Plus, RefreshCw, Save, Send, Trash2, Upload, Undo2 } from "lucide-react";
import { useCallback, useEffect, useState } from "react";
import { zodResolver } from "@hookform/resolvers/zod";
import { useFieldArray, useForm, useWatch } from "react-hook-form";
import { useCriterioActivoSwal } from "@/componentes/notificaciones/CriterioActivoSwal";
import { criterioActivoToast as toast } from "@/componentes/notificaciones/CriterioActivoToast";
import type {
  CursoAdmin,
  CursoDatos,
} from "@/funcionalidades/admin/esquemas/cursos.schema";
import { esquemaCursoDatos, esquemaPublicarCurso } from "@/funcionalidades/admin/esquemas/cursos.schema";
import {
  despublicarCursoAdmin,
  guardarCursoAdmin,
  listarCursosAdmin,
  publicarCursoAdmin,
} from "@/servicios/administracion.service";
import { ErrorApi } from "@/servicios/expertos.service";
import { urlVideoYoutube } from "@/funcionalidades/cursos/youtube";

const cursoVacio: CursoDatos = {
  titulo: "",
  descripcion: "",
  lecciones: [],
  preguntas: [],
};

function mensajeError(error: unknown): string {
  return error instanceof ErrorApi
    ? error.message
    : "No se pudo completar la operación del curso.";
}

export function GestorCursos() {
  const confirmar = useCriterioActivoSwal();
  const [cursos, setCursos] = useState<CursoAdmin[]>([]);
  const [cursoId, setCursoId] = useState<string | undefined>();
  const [cargando, setCargando] = useState(true);
  const [procesando, setProcesando] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const {
    control,
    register,
    getValues,
    reset,
    setValue,
    setError: setErrorCampo,
    trigger,
    handleSubmit,
    formState: { errors },
  } = useForm<CursoDatos>({
    resolver: zodResolver(esquemaCursoDatos),
    defaultValues: cursoVacio,
    mode: "onSubmit",
  });
  const {
    fields: camposLecciones,
    append: agregarLeccion,
    remove: quitarLeccion,
  } = useFieldArray({ control, name: "lecciones" });
  const {
    fields: camposPreguntas,
    append: agregarPregunta,
    remove: quitarPregunta,
  } = useFieldArray({ control, name: "preguntas" });
  const borradorObservado = useWatch({ control, defaultValue: cursoVacio });
  const borrador: CursoDatos = {
    titulo: borradorObservado.titulo ?? "",
    descripcion: borradorObservado.descripcion ?? "",
    lecciones: (borradorObservado.lecciones ?? []).map((leccion) => ({
      titulo: leccion?.titulo ?? "",
      contenido: leccion?.contenido ?? "",
      video_url: leccion?.video_url ?? null,
    })),
    preguntas: (borradorObservado.preguntas ?? []).map((pregunta) => ({
      pregunta: pregunta?.pregunta ?? "",
      opciones: pregunta?.opciones ?? [],
      respuesta_correcta: pregunta?.respuesta_correcta ?? 0,
    })),
  };

  const cargarCursos = useCallback(async () => {
    setCargando(true);
    setError(null);
    try {
      setCursos(await listarCursosAdmin());
    } catch (fallo) {
      setError(mensajeError(fallo));
    } finally {
      setCargando(false);
    }
  }, []);

  useEffect(() => {
    let vigente = true;
    listarCursosAdmin()
      .then((resultado) => {
        if (vigente) setCursos(resultado);
      })
      .catch((fallo: unknown) => {
        if (vigente) setError(mensajeError(fallo));
      })
      .finally(() => {
        if (vigente) setCargando(false);
      });

    return () => {
      vigente = false;
    };
  }, []);

  function nuevoCurso() {
    setCursoId(undefined);
    reset(cursoVacio);
  }

  function cambiarLeccion(
    indice: number,
    campo: "titulo" | "contenido" | "video_url",
    valor: string,
  ) {
    if (campo === "video_url") {
      setValue(`lecciones.${indice}.video_url`, valor || null, {
        shouldDirty: true,
        shouldValidate: true,
      });
      return;
    }
    setValue(`lecciones.${indice}.${campo}`, valor, {
      shouldDirty: true,
      shouldValidate: true,
    });
  }

  function cambiarOpcion(indice: number, indiceOpcion: number, valor: string) {
    const opciones = getValues(`preguntas.${indice}.opciones`);
    setValue(
      `preguntas.${indice}.opciones`,
      opciones.map((actual, i) => i === indiceOpcion ? valor : actual),
      { shouldDirty: true, shouldValidate: true },
    );
  }

  function editarCurso(curso: CursoAdmin) {
    setCursoId(curso.id);
    reset({
      titulo: curso.titulo,
      descripcion: curso.descripcion,
      lecciones: curso.lecciones.map((leccion) => ({ ...leccion })),
      preguntas: curso.preguntas.map((pregunta) => ({
        ...pregunta,
        opciones: [...pregunta.opciones],
      })),
    });
  }

  async function guardar(datos: CursoDatos) {
    if (cursoId && !(await confirmar({
      titulo: "Guardar cambios del curso",
      mensaje: "Si cambias el contenido, se reiniciarán los avances guardados de este curso. ¿Continuar?",
      confirmar: "Guardar cambios",
    }))) return;
    setProcesando(true);
    try {
      const curso = await guardarCursoAdmin(datos, cursoId);
      setCursoId(curso.id);
      await cargarCursos();
      toast.success("Borrador guardado.");
    } catch (fallo) {
      toast.error(mensajeError(fallo));
    } finally {
      setProcesando(false);
    }
  }

  async function publicar() {
    const datos = getValues();
    const datosValidos = esquemaCursoDatos.safeParse(datos);
    if (!datosValidos.success) {
      await trigger();
      return;
    }
    const publicacionValida = esquemaPublicarCurso.safeParse(datosValidos.data);
    if (!publicacionValida.success) {
      for (const incidencia of publicacionValida.error.issues) {
        const campo = incidencia.path[0];
        if (campo === "lecciones" || campo === "preguntas") {
          setErrorCampo(campo, { type: "manual", message: incidencia.message });
        }
      }
      return;
    }
    if (cursoId && !(await confirmar({
      titulo: "Publicar curso",
      mensaje: "Si cambiaste el contenido, se reiniciarán los avances guardados de este curso. ¿Continuar?",
      confirmar: "Publicar",
    }))) return;
    setProcesando(true);
    try {
      const guardado = await guardarCursoAdmin(publicacionValida.data, cursoId);
      await publicarCursoAdmin(guardado.id);
      nuevoCurso();
      await cargarCursos();
      toast.success("Curso publicado para todos los expertos aprobados.");
    } catch (fallo) {
      toast.error(mensajeError(fallo));
    } finally {
      setProcesando(false);
    }
  }

  async function publicarExistente(curso: CursoAdmin) {
    if (cursoId === curso.id) {
      await publicar();
      return;
    }
    setProcesando(true);
    try {
      await publicarCursoAdmin(curso.id);
      await cargarCursos();
      toast.success("Curso publicado para todos los expertos aprobados.");
    } catch (fallo) {
      toast.error(mensajeError(fallo));
    } finally {
      setProcesando(false);
    }
  }

  async function despublicar(curso: CursoAdmin) {
    if (!(await confirmar({
      titulo: "Despublicar curso",
      mensaje: "Despublicar el curso reiniciará el avance de todos los expertos en él. ¿Continuar?",
      confirmar: "Despublicar",
    }))) {
      return;
    }
    setProcesando(true);
    try {
      await despublicarCursoAdmin(curso.id);
      await cargarCursos();
      toast.success(
        "Curso despublicado. El avance asociado se reinició para proteger la validez de la formación.",
      );
    } catch (fallo) {
      toast.error(mensajeError(fallo));
    } finally {
      setProcesando(false);
    }
  }

  const seleccionado = cursos.find((curso) => curso.id === cursoId);
  const bloqueado = seleccionado?.estado === "publicado";

  return (
    <main className="mx-auto w-full max-w-[1500px] px-5 py-8 sm:px-8 sm:py-10">
      <p className="text-xs font-bold uppercase tracking-[0.14em] text-brand-amber">
        Operaciones / Formación
      </p>
      <div className="mt-3 flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="text-3xl font-semibold tracking-[-0.04em] text-slate-950 sm:text-4xl">
            Cursos obligatorios
          </h1>
          <p className="mt-2 max-w-3xl text-sm leading-6 text-slate-600">
            Crea cursos comunes para todos los expertos. Para publicar se
            requiere al menos una lección y tres preguntas de evaluación.
            Aprobar exige 80%; los intentos son ilimitados.
          </p>
        </div>
        <button
          className="inline-flex min-h-11 items-center justify-center gap-2 rounded-lg border border-brand-amber bg-brand-navy px-5 text-sm font-semibold text-brand-white transition hover:bg-brand-gray-50 hover:text-brand-navy"
          type="button"
          onClick={nuevoCurso}
        >
          <Plus aria-hidden="true" size={18} /><span className="max-lg:sr-only">Crear curso</span>
        </button>
      </div>

      {error && (
        <div className="mt-6 rounded-xl border border-red-200 bg-red-50 p-4 text-red-800" role="alert">
          <p>{error}</p>
          <button className="mt-3 inline-flex items-center gap-2 font-semibold underline" type="button" onClick={() => void cargarCursos()}>
            <RefreshCw aria-hidden="true" size={17} /><span className="max-lg:sr-only">Intentar de nuevo</span>
          </button>
        </div>
      )}

      <div className="mt-8 grid items-start gap-6 xl:grid-cols-[minmax(0,1.3fr)_minmax(360px,0.9fr)]">
        <section className="grid gap-4" aria-label="Cursos existentes">
          <div className="flex items-center justify-between">
            <h2 className="text-lg font-semibold text-slate-950">Catálogo</h2>
            <button
              className="inline-flex items-center gap-2 text-sm font-semibold text-brand-amber underline"
              type="button"
              onClick={() => void cargarCursos()}
              disabled={cargando}
            >
              <RefreshCw aria-hidden="true" size={17} /><span className="max-lg:sr-only">Actualizar</span>
            </button>
          </div>
          {cargando && <p role="status" className="text-sm text-slate-600">Cargando cursos...</p>}
          {!cargando && cursos.length === 0 && (
            <div className="rounded-xl border border-dashed border-slate-300 bg-brand-gray-50 p-7 text-sm text-slate-600">
              Aún no hay cursos. Crea un borrador para comenzar.
            </div>
          )}
          {cursos.map((curso) => (
            <article className="rounded-xl bg-brand-gray-50 p-5" key={curso.id}>
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div>
                  <span className={`rounded-full px-3 py-1 text-xs font-semibold ${curso.estado === "publicado" ? "bg-emerald-50 text-emerald-800" : "bg-brand-white text-brand-navy"}`}>
                    {curso.estado === "publicado" ? "Publicado · obligatorio" : "Borrador"}
                  </span>
                  <h3 className="mt-3 text-lg font-semibold text-slate-950">{curso.titulo}</h3>
                  <p className="mt-1 text-sm leading-6 text-slate-600">{curso.descripcion}</p>
                  <p className="mt-3 text-xs text-slate-500">
                    {curso.lecciones.length} lecciones · {curso.preguntas.length} preguntas
                  </p>
                </div>
                <div className="flex gap-2">
                  {curso.estado === "borrador" ? (
                    <>
                      <button
                        className="inline-flex min-h-9 items-center justify-center gap-2 rounded-lg border border-brand-amber bg-brand-white px-3 text-sm font-semibold text-brand-navy hover:bg-brand-gray-50"
                        type="button"
                        onClick={() => editarCurso(curso)}
                      >
                        <Pencil aria-hidden="true" size={17} /><span className="max-lg:sr-only">Editar</span>
                      </button>
                      <button
                        className="inline-flex min-h-9 items-center justify-center gap-2 rounded-lg border border-brand-amber bg-brand-navy px-3 text-sm font-semibold text-brand-white hover:bg-brand-gray-50 hover:text-brand-navy disabled:opacity-50"
                        type="button"
                        disabled={procesando}
                        onClick={() => void publicarExistente(curso)}
                      >
                        <Upload aria-hidden="true" size={17} /><span className="max-lg:sr-only">Publicar</span>
                      </button>
                    </>
                  ) : (
                    <>
                    <button
                      className="inline-flex min-h-9 items-center justify-center gap-2 rounded-lg border border-brand-amber bg-brand-white px-3 text-sm font-semibold text-brand-navy hover:bg-brand-gray-50"
                      type="button"
                      aria-label={`Ver curso ${curso.titulo}`}
                      onClick={() => editarCurso(curso)}
                    >
                      <Pencil aria-hidden="true" size={17} /><span className="max-lg:sr-only">Ver</span>
                    </button>
                    <button
                      className="inline-flex min-h-9 items-center justify-center gap-2 rounded-lg border border-amber-300 px-3 text-sm font-semibold text-amber-900 hover:bg-amber-50 disabled:opacity-50"
                      type="button"
                      disabled={procesando}
                      onClick={() => void despublicar(curso)}
                    >
                      <Undo2 aria-hidden="true" size={17} /><span className="max-lg:sr-only">Despublicar</span>
                    </button>
                    </>
                  )}
                </div>
              </div>
            </article>
          ))}
        </section>

        <form className="grid gap-5 rounded-xl bg-brand-gray-50 p-5 sm:p-6" noValidate onSubmit={handleSubmit(guardar)}>
          <div>
            <h2 className="text-lg font-semibold text-slate-950">
              {cursoId ? "Editar curso" : "Nuevo curso"}
            </h2>
            <p className="mt-1 text-xs text-slate-500">
              Los cursos publicados se asignan a todos los expertos aprobados.
              Modificar el contenido de un borrador con avances guardados reinicia esos avances.
            </p>
          </div>
          <aside className="rounded-lg bg-brand-white p-4 text-sm text-brand-navy">
            <p className="font-semibold">Ideas para cursos comunes</p>
            <ul className="mt-2 grid gap-1 leading-6">
              <li>Metodología de consultoría, alcance y entregables.</li>
              <li>Confidencialidad, protección de datos y conflictos de interés.</li>
              <li>Comunicación profesional, seguimiento y cierre del servicio.</li>
            </ul>
          </aside>
          <label className="grid gap-2 text-sm font-semibold text-slate-700">
            Título
            <input
              className="min-h-11 rounded-lg bg-brand-gray-50 px-3 font-normal text-brand-navy outline-none focus:ring-2 focus:ring-brand-amber"
              required
              minLength={3}
              maxLength={160}
              disabled={bloqueado}
              aria-invalid={Boolean(errors.titulo)}
              {...register("titulo")}
            />
            {errors.titulo && <span className="text-sm font-normal text-red-700" role="alert">{errors.titulo.message}</span>}
          </label>
          <label className="grid gap-2 text-sm font-semibold text-slate-700">
            Descripción
            <textarea
              className="rounded-lg bg-brand-gray-50 px-3 py-2 font-normal text-brand-navy outline-none focus:ring-2 focus:ring-brand-amber"
              required
              minLength={10}
              maxLength={2000}
              disabled={bloqueado}
              rows={3}
              aria-invalid={Boolean(errors.descripcion)}
              {...register("descripcion")}
            />
            {errors.descripcion && <span className="text-sm font-normal text-red-700" role="alert">{errors.descripcion.message}</span>}
          </label>

          <section className="grid gap-3 border-t border-slate-100 pt-4">
            <div className="flex items-center justify-between gap-2">
              <h3 className="text-sm font-bold text-slate-800">Lecciones</h3>
              <button
                className="inline-flex items-center gap-2 text-sm font-semibold text-brand-amber underline"
                type="button"
                disabled={bloqueado || camposLecciones.length >= 30}
                onClick={() => agregarLeccion({ titulo: "", contenido: "" })}
              >
                <Plus aria-hidden="true" size={17} /><span className="max-lg:sr-only">Agregar lección</span>
              </button>
            </div>
            {borrador.lecciones.map((leccion, indice) => (
              <fieldset className="grid gap-2 rounded-lg border border-slate-200 p-3" key={camposLecciones[indice]?.id}>
                <legend className="px-1 text-xs font-semibold text-slate-500">Lección {indice + 1}</legend>
                <input
                  className="min-h-10 rounded-md bg-brand-gray-50 px-3 text-sm text-brand-navy outline-none focus:ring-2 focus:ring-brand-amber"
                  placeholder="Título de la lección"
                  required
                  minLength={2}
                  maxLength={160}
                  disabled={bloqueado}
                  aria-invalid={Boolean(errors.lecciones?.[indice]?.titulo)}
                  {...register(`lecciones.${indice}.titulo`)}
                />
                {errors.lecciones?.[indice]?.titulo && <span className="text-sm text-red-700" role="alert">{errors.lecciones[indice]?.titulo?.message}</span>}
                <textarea
                  className="rounded-md bg-brand-gray-50 px-3 py-2 text-sm text-brand-navy outline-none focus:ring-2 focus:ring-brand-amber"
                  placeholder="Contenido de la lección"
                  required
                  minLength={10}
                  maxLength={10000}
                  rows={4}
                  disabled={bloqueado}
                  aria-invalid={Boolean(errors.lecciones?.[indice]?.contenido)}
                  {...register(`lecciones.${indice}.contenido`)}
                />
                {errors.lecciones?.[indice]?.contenido && <span className="text-sm text-red-700" role="alert">{errors.lecciones[indice]?.contenido?.message}</span>}
                <label className="grid gap-1 text-xs font-semibold text-slate-700">
                  Enlace de YouTube (opcional)
                  <input
                    className="min-h-10 rounded-md bg-brand-gray-50 px-3 text-sm font-normal text-brand-navy outline-none focus:ring-2 focus:ring-brand-amber"
                    type="url"
                    maxLength={500}
                    placeholder="https://www.youtube.com/watch?v=..."
                    disabled={bloqueado}
                    value={leccion.video_url ?? ""}
                    aria-invalid={Boolean(errors.lecciones?.[indice]?.video_url)}
                    onChange={(evento) => cambiarLeccion(indice, "video_url", evento.target.value)}
                  />
                  {errors.lecciones?.[indice]?.video_url && <span className="text-sm font-normal text-red-700" role="alert">{errors.lecciones[indice]?.video_url?.message}</span>}
                </label>
                {leccion.video_url && urlVideoYoutube(leccion.video_url) && (
                  <div className="aspect-video overflow-hidden rounded-lg bg-slate-900">
                    <iframe className="h-full w-full" src={urlVideoYoutube(leccion.video_url) ?? undefined}
                      title={`Vista previa: ${leccion.titulo || "video de lección"}`} loading="lazy"
                      referrerPolicy="strict-origin-when-cross-origin"
                      allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
                      allowFullScreen />
                  </div>
                )}
                <button
                  className="inline-flex items-center gap-2 justify-self-start text-xs font-semibold text-red-700 underline"
                  type="button"
                  disabled={bloqueado}
                  onClick={() => quitarLeccion(indice)}
                >
                  <Trash2 aria-hidden="true" size={16} /><span className="max-lg:sr-only">Quitar lección</span>
                </button>
              </fieldset>
            ))}
            {errors.lecciones?.root?.message && <p className="text-sm text-red-700" role="alert">{errors.lecciones.root.message}</p>}
          </section>

          <section className="grid gap-3 border-t border-slate-100 pt-4">
            <div className="flex items-center justify-between gap-2">
              <h3 className="text-sm font-bold text-slate-800">Evaluación</h3>
              <button
                className="inline-flex items-center gap-2 text-sm font-semibold text-brand-amber underline"
                type="button"
                disabled={bloqueado || borrador.preguntas.length >= 50}
                onClick={() => agregarPregunta({ pregunta: "", opciones: ["", ""], respuesta_correcta: 0 })}
              >
                <Plus aria-hidden="true" size={17} /><span className="max-lg:sr-only">Agregar pregunta</span>
              </button>
            </div>
            <p className="text-xs text-slate-500">Agrega al menos 3 preguntas. Cada respuesta correcta vale lo mismo.</p>
            {borrador.preguntas.map((pregunta, indice) => (
              <fieldset className="grid gap-2 rounded-lg border border-slate-200 p-3" key={camposPreguntas[indice]?.id}>
                <legend className="px-1 text-xs font-semibold text-slate-500">Pregunta {indice + 1}</legend>
                <textarea
                  className="rounded-md bg-brand-gray-50 px-3 py-2 text-sm text-brand-navy outline-none focus:ring-2 focus:ring-brand-amber"
                  placeholder="Escribe la pregunta"
                  required
                  minLength={10}
                  maxLength={500}
                  rows={2}
                  disabled={bloqueado}
                  aria-invalid={Boolean(errors.preguntas?.[indice]?.pregunta)}
                  {...register(`preguntas.${indice}.pregunta`)}
                />
                {errors.preguntas?.[indice]?.pregunta && <span className="text-sm text-red-700" role="alert">{errors.preguntas[indice]?.pregunta?.message}</span>}
                {pregunta.opciones.map((opcion, indiceOpcion) => (
                  <label className="flex items-center gap-2 text-xs text-slate-700" key={indiceOpcion}>
                    <input
                      type="radio"
                      name={`correcta-${indice}`}
                      checked={pregunta.respuesta_correcta === indiceOpcion}
                      disabled={bloqueado}
                      onChange={() => setValue(`preguntas.${indice}.respuesta_correcta`, indiceOpcion, { shouldDirty: true, shouldValidate: true })}
                    />
                    <input
                      className="min-h-9 min-w-0 flex-1 rounded-md bg-brand-gray-50 px-2 text-sm text-brand-navy outline-none focus:ring-2 focus:ring-brand-amber"
                      placeholder={`Opción ${indiceOpcion + 1}${pregunta.respuesta_correcta === indiceOpcion ? " (correcta)" : ""}`}
                      required
                      maxLength={500}
                      disabled={bloqueado}
                      value={opcion}
                      aria-invalid={Boolean(errors.preguntas?.[indice]?.opciones?.[indiceOpcion])}
                      onChange={(evento) => cambiarOpcion(indice, indiceOpcion, evento.target.value)}
                    />
                    {errors.preguntas?.[indice]?.opciones?.[indiceOpcion] && <span className="text-sm text-red-700" role="alert">{errors.preguntas[indice]?.opciones?.[indiceOpcion]?.message}</span>}
                  </label>
                ))}
                <div className="flex gap-3">
                  <button
                    className="inline-flex items-center gap-2 text-xs font-semibold text-brand-amber underline"
                    type="button"
                    disabled={bloqueado || pregunta.opciones.length >= 5}
                    onClick={() => setValue(`preguntas.${indice}.opciones`, [...pregunta.opciones, ""], { shouldDirty: true, shouldValidate: true })}
                  >
                    <Plus aria-hidden="true" size={16} /><span className="max-lg:sr-only">Agregar opción</span>
                  </button>
                  <button
                    className="inline-flex items-center gap-2 text-xs font-semibold text-red-700 underline"
                    type="button"
                    disabled={bloqueado}
                    onClick={() => quitarPregunta(indice)}
                  >
                    <Trash2 aria-hidden="true" size={16} /><span className="max-lg:sr-only">Quitar pregunta</span>
                  </button>
                </div>
              </fieldset>
            ))}
            {errors.preguntas?.root?.message && <p className="text-sm text-red-700" role="alert">{errors.preguntas.root.message}</p>}
          </section>

          <div className="flex flex-wrap gap-3 border-t border-slate-100 pt-4">
            <button
              className="inline-flex min-h-10 items-center justify-center gap-2 rounded-lg border border-brand-amber bg-brand-white px-4 text-sm font-semibold text-brand-navy disabled:opacity-50"
              type="submit"
              disabled={procesando || bloqueado}
            >
              <Save aria-hidden="true" size={17} /><span className="max-lg:sr-only">Guardar borrador</span>
            </button>
            <button
              className="inline-flex min-h-10 items-center justify-center gap-2 rounded-lg border border-brand-amber bg-brand-navy px-4 text-sm font-semibold text-brand-white hover:bg-brand-gray-50 hover:text-brand-navy disabled:opacity-50"
              type="button"
              disabled={procesando || bloqueado}
              onClick={() => void publicar()}
            >
              <Send aria-hidden="true" size={17} /><span className="max-lg:sr-only">Publicar curso</span>
            </button>
          </div>
          {bloqueado && (
            <p className="text-xs text-amber-800">
              Para editar este curso, despublícalo primero. Esto reiniciará los avances de los expertos.
            </p>
          )}
        </form>
      </div>
    </main>
  );
}
