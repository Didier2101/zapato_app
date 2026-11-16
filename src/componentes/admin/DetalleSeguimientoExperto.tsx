"use client";

import Link from "next/link";
import { useParams } from "next/navigation";
import { useEffect, useState } from "react";
import { ArrowLeft, Check, CheckCircle, RotateCcw } from "lucide-react";
import { criterioActivoToast as toast } from "@/componentes/notificaciones/CriterioActivoToast";
import type { ExpertoPendiente } from "@/funcionalidades/admin/esquemas/revision-expertos.schema";
import {
  aprobarActualizacionExperto,
  aprobarExperto,
  consultarDetalleSeguimientoExperto,
  rechazarActualizacionExperto,
  rechazarExperto,
  urlDescargaCredencial,
} from "@/servicios/administracion.service";
import { ErrorApi } from "@/servicios/expertos.service";

const etiquetasPaso: Record<string, string> = {
  completado: "Completado",
  pendiente: "Pendiente",
  pendiente_envio: "Listo para enviar",
  en_revision: "En revisión",
  rechazado: "Requiere correcciones",
  bloqueado: "Bloqueado",
  en_curso: "En curso",
};

const etiquetasCiclo: Record<string, string> = {
  borrador: "En proceso",
  pendiente: "En revisión",
  verificado: "Admitido",
  rechazado: "Requiere correcciones",
};

function mensajeError(error: unknown): string {
  return error instanceof ErrorApi
    ? error.message
    : "No se pudo cargar el detalle del experto.";
}

export function DetalleSeguimientoExperto() {
  const parametros = useParams<{ perfil_id: string }>();
  const perfilId = parametros.perfil_id;
  const [experto, setExperto] = useState<ExpertoPendiente | null>(null);
  const [motivo, setMotivo] = useState("");
  const [cargando, setCargando] = useState(true);
  const [procesando, setProcesando] = useState(false);
  const [procesandoCredencial, setProcesandoCredencial] = useState<string | null>(null);
  const [motivosCredenciales, setMotivosCredenciales] = useState<Record<string, string>>({});
  const [error, setError] = useState<string | null>(null);
  const [errorFoto, setErrorFoto] = useState(false);

  useEffect(() => {
    let vigente = true;
    consultarDetalleSeguimientoExperto(perfilId)
      .then((resultado) => {
        if (vigente) setExperto(resultado);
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
  }, [perfilId]);

  async function decidir(aprobado: boolean) {
    if (!experto) return;
    if (!aprobado && motivo.trim().length < 10) {
      toast.error("Indica un motivo de al menos 10 caracteres.");
      return;
    }

    setProcesando(true);
    try {
      if (aprobado) {
        await aprobarExperto(experto.perfil_id);
        toast.success("Experto admitido. Ya puede iniciar los cursos obligatorios.");
      } else {
        await rechazarExperto(experto.perfil_id, motivo.trim());
        toast.success("Expediente devuelto para correcciones.");
      }
      const actualizado = await consultarDetalleSeguimientoExperto(perfilId);
      setExperto(actualizado);
    } catch (fallo) {
      toast.error(mensajeError(fallo));
    } finally {
      setProcesando(false);
    }
  }

  async function decidirActualizacion(credencialId: string, aprobado: boolean) {
    if (!experto) return;
    const motivoCredencial = motivosCredenciales[credencialId]?.trim() ?? "";
    if (!aprobado && motivoCredencial.length < 10) {
      toast.error("Indica un motivo de al menos 10 caracteres para rechazar el dato.");
      return;
    }

    setProcesandoCredencial(credencialId);
    try {
      if (aprobado) {
        await aprobarActualizacionExperto(experto.perfil_id, credencialId);
        toast.success("Dato aprobado y agregado al perfil del experto.");
      } else {
        await rechazarActualizacionExperto(experto.perfil_id, credencialId, motivoCredencial);
        toast.success("Dato rechazado. El motivo quedó visible para el experto.");
      }
      setExperto(await consultarDetalleSeguimientoExperto(perfilId));
    } catch (fallo) {
      toast.error(mensajeError(fallo));
    } finally {
      setProcesandoCredencial(null);
    }
  }

  if (cargando) {
    return (
      <main className="mx-auto max-w-5xl px-5 py-12 text-slate-600">
        <p role="status">Cargando detalle del experto...</p>
      </main>
    );
  }

  if (error || !experto) {
    return (
      <main className="mx-auto max-w-5xl px-5 py-12">
        <section className="rounded-xl border border-red-200 bg-red-50 p-6 text-red-900" role="alert">
          <h1 className="text-xl font-semibold">No pudimos cargar el expediente</h1>
          <p className="mt-2">{error ?? "No se encontró el experto."}</p>
          <Link className="mt-4 inline-flex font-semibold underline" href="/admin/revisiones">
            Volver a la lista
          </Link>
        </section>
      </main>
    );
  }

  const nombre = [experto.nombres, experto.apellidos].filter(Boolean).join(" ");
  const pasoCursos = experto.progreso.pasos.find((paso) => paso.clave === "cursos");
  const estadoCursos = pasoCursos?.estado;
  const estadoPrincipal =
    experto.estado_verificacion === "verificado" && estadoCursos === "completado"
      ? "Activo"
      : experto.estado_verificacion === "verificado" && estadoCursos === "en_curso"
        ? "En cursos"
        : etiquetasCiclo[experto.estado_verificacion] ?? "En proceso";

  return (
    <main className="mx-auto w-full max-w-[1500px] px-5 py-8 sm:px-8 sm:py-10">
      <Link
        className="inline-flex min-h-10 items-center gap-2 text-sm font-semibold text-brand-amber hover:underline"
        href="/admin/revisiones"
      >
        <ArrowLeft aria-hidden="true" className="inline" size={17} /> Volver a revisión de expertos
      </Link>

      <header className="mt-5 flex flex-wrap items-start justify-between gap-5">
        {experto.tiene_foto && (
          // eslint-disable-next-line @next/next/no-img-element
          <img alt={`Foto de ${nombre || "experto"}`} className="h-24 w-24 shrink-0 rounded-full object-cover sm:h-32 sm:w-32" onError={() => setErrorFoto(true)} src={`${process.env.NEXT_PUBLIC_API_URL ?? "/api/v1"}/administracion/expertos/${experto.perfil_id}/foto`} />
        )}
        <div>
          <p className="text-xs font-bold uppercase tracking-[0.14em] text-brand-amber">
            Expediente / {experto.perfil_id}
          </p>
          <h1 className="mt-2 text-3xl font-semibold tracking-[-0.04em] text-slate-950 sm:text-4xl">
            {nombre || experto.correo}
          </h1>
          {nombre && <p className="mt-2 text-slate-600">{experto.correo}</p>}
          {errorFoto && <p role="alert" className="mt-1 text-sm text-red-700">No se pudo cargar la foto del experto.</p>}
          {experto.tiene_foto && experto.correo.endsWith("@example.test") && (
            <p className="mt-1 text-xs text-slate-500">Perfil de demostración: foto ilustrativa, no representa al experto ficticio.</p>
          )}
          <p className="mt-1 text-slate-600">{experto.titulo_profesional || "Perfil profesional por completar"}</p>
        </div>
        <span className="rounded-full bg-brand-gray-50 px-4 py-2 text-sm font-semibold text-brand-navy">
          {estadoPrincipal}
        </span>
      </header>

      <section className="mt-7 rounded-2xl bg-brand-gray-50 p-5 sm:p-7" aria-label="Progreso del experto">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="text-lg font-semibold text-slate-950">Progreso del experto</h2>
            <p className="mt-1 text-sm text-slate-500">
              Registrado{" "}
              {new Intl.DateTimeFormat("es-CO", { dateStyle: "long" }).format(
                new Date(experto.creado_en),
              )}
            </p>
          </div>
          <span className="text-lg font-bold text-brand-amber">
            {experto.progreso.porcentaje}%
          </span>
        </div>
        <div
          className="mt-4 h-2.5 overflow-hidden rounded-full bg-slate-200"
          role="progressbar"
          aria-label="Progreso completo del registro y activación"
          aria-valuemin={0}
          aria-valuemax={100}
          aria-valuenow={experto.progreso.porcentaje}
        >
          <div
            className="h-full rounded-full bg-brand-amber transition-[width]"
            style={{ width: `${experto.progreso.porcentaje}%` }}
          />
        </div>
        <ol className="mt-6 grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
          {experto.progreso.pasos.map((paso, indice) => (
            <li className="flex gap-3 rounded-xl border border-slate-200 p-4" key={paso.clave}>
              <span
                className={`grid h-7 w-7 shrink-0 place-items-center rounded-full text-sm font-bold ${
                  paso.estado === "completado"
                    ? "bg-emerald-100 text-emerald-800"
                    : paso.estado === "rechazado"
                      ? "bg-red-100 text-red-800"
                      : "bg-brand-white text-brand-navy"
                }`}
                aria-hidden="true"
              >
                {paso.estado === "completado" ? "✓" : indice + 1}
              </span>
              <span>
                <span className="block font-semibold text-slate-900">{paso.titulo}</span>
                <span className="mt-1 block text-sm text-slate-600">
                  {etiquetasPaso[paso.estado] ?? paso.estado}
                </span>
                {paso.detalle && <span className="mt-1 block text-xs text-slate-500">{paso.detalle}</span>}
              </span>
            </li>
          ))}
        </ol>
      </section>

      <div className="mt-6 grid items-start gap-6 xl:grid-cols-[1.25fr_0.85fr]">
        <div className="grid gap-6">
          <section className="rounded-2xl bg-brand-gray-50 p-5 sm:p-7">
            <h2 className="text-lg font-semibold text-slate-950">Datos personales y profesionales</h2>
            <dl className="mt-5 grid gap-x-6 gap-y-4 sm:grid-cols-2">
              <div>
                <dt className="text-xs font-bold text-slate-500">Nombre</dt>
                <dd className="mt-1 text-slate-800">{nombre || "Pendiente"}</dd>
              </div>
              <div>
                <dt className="text-xs font-bold text-slate-500">Correo</dt>
                <dd className="mt-1 break-all text-slate-800">{experto.correo}</dd>
              </div>
              <div>
                <dt className="text-xs font-bold text-slate-500">Teléfono</dt>
                <dd className="mt-1 text-slate-800">{experto.telefono || "Pendiente"}</dd>
              </div>
              <div>
                <dt className="text-xs font-bold text-slate-500">Documento de identidad</dt>
                <dd className="mt-1 text-slate-800">{[experto.tipo_documento, experto.numero_documento].filter(Boolean).join(" · ") || "Pendiente"}</dd>
              </div>
              <div>
                <dt className="text-xs font-bold text-slate-500">Título profesional</dt>
                <dd className="mt-1 text-slate-800">{experto.titulo_profesional || "Pendiente"}</dd>
              </div>
              <div>
                <dt className="text-xs font-bold text-slate-500">Años de experiencia</dt>
                <dd className="mt-1 text-slate-800">{experto.anos_experiencia ?? "Pendiente"}</dd>
              </div>
              <div>
                <dt className="text-xs font-bold text-slate-500">Sectores</dt>
                <dd className="mt-1 text-slate-800">{experto.sectores.join(", ") || "Pendiente"}</dd>
              </div>
              <div>
                <dt className="text-xs font-bold text-slate-500">Especialidades</dt>
                <dd className="mt-1 text-slate-800">{experto.especialidades.join(", ") || "Pendiente"}</dd>
              </div>
              <div className="sm:col-span-2">
                <dt className="text-xs font-bold text-slate-500">Resumen técnico</dt>
                <dd className="mt-1 whitespace-pre-wrap leading-7 text-slate-800">{experto.resumen_tecnico || "Pendiente"}</dd>
              </div>
              <div className="sm:col-span-2">
                <dt className="text-xs font-bold text-slate-500">Certificaciones declaradas</dt>
                <dd className="mt-1 text-slate-800">{experto.certificaciones.join(", ") || "Ninguna declarada"}</dd>
              </div>
              <div>
                <dt className="text-xs font-bold text-slate-500">Nivel académico</dt>
                <dd className="mt-1 text-slate-800">{experto.nivel_academico || "Pendiente"}</dd>
              </div>
              <div>
                <dt className="text-xs font-bold text-slate-500">Programa</dt>
                <dd className="mt-1 text-slate-800">{experto.programa_academico || "Pendiente"}</dd>
              </div>
              <div>
                <dt className="text-xs font-bold text-slate-500">Institución / graduación</dt>
                <dd className="mt-1 text-slate-800">
                  {[experto.institucion_educativa, experto.anio_graduacion].filter(Boolean).join(" · ") || "Pendiente"}
                </dd>
              </div>
              <div>
                <dt className="text-xs font-bold text-slate-500">Verificación de perfil</dt>
                <dd className="mt-1 text-slate-800">{etiquetasCiclo[experto.estado_verificacion] ?? experto.estado_verificacion}</dd>
              </div>
            </dl>
          </section>

          <section className="rounded-2xl bg-brand-gray-50 p-5 sm:p-7">
            <h2 className="text-lg font-semibold text-slate-950">Cursos obligatorios</h2>
            <ul className="mt-4 grid gap-3">
              {experto.cursos.map((curso) => (
                <li className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-slate-200 p-4" key={curso.curso_id}>
                  <div>
                    <p className="font-semibold text-slate-900">{curso.titulo}</p>
                    <p className="mt-1 text-sm text-slate-600">
                      {curso.estado === "bloqueado"
                        ? "Bloqueado hasta que se admita el perfil"
                        : curso.estado === "en_curso"
                          ? "En curso"
                          : curso.estado === "completado"
                            ? "Aprobado"
                            : "Pendiente"}
                      {curso.puntaje !== null ? ` · Puntaje: ${curso.puntaje}%` : ""}
                    </p>
                  </div>
                  <span className="text-sm text-slate-500">
                    {curso.intentos} {curso.intentos === 1 ? "intento" : "intentos"}
                  </span>
                </li>
              ))}
              {experto.cursos.length === 0 && (
                <li className="rounded-lg bg-brand-white p-4 text-sm text-slate-600">
                  Aún no hay cursos obligatorios publicados.
                </li>
              )}
            </ul>
          </section>
        </div>

        <aside className="grid gap-6">
          <section className="rounded-2xl bg-brand-gray-50 p-5 sm:p-7">
            <h2 className="text-lg font-semibold text-slate-950">Documentos PDF</h2>
            <ul className="mt-4 grid gap-3">
              {experto.documentos.map((documento) => (
                <li className="flex flex-wrap items-center justify-between gap-3 rounded-lg bg-brand-white p-3" key={documento.id}>
                  <span>
                    <span className="block text-sm font-medium text-slate-800">
                      {documento.nombre_documento || documento.tipo.replaceAll("_", " ")}
                    </span>
                    {documento.institucion && <span className="mt-1 block text-xs text-slate-600">{documento.institucion}</span>}
                    {documento.nivel_academico && (
                      <span className="mt-1 block text-xs text-slate-600">
                        {[documento.nivel_academico, documento.anio_graduacion].filter(Boolean).join(" · ")}
                      </span>
                    )}
                    {(documento.emitida_el || documento.vence_el) && (
                      <span className="mt-1 block text-xs text-slate-600">
                        {documento.emitida_el ? `Emitida: ${documento.emitida_el}` : ""}
                        {documento.emitida_el && documento.vence_el ? " · " : ""}
                        {documento.vence_el ? `Vence: ${documento.vence_el}` : ""}
                      </span>
                    )}
                    <span className="mt-1 block text-xs capitalize text-slate-500">{documento.estado}</span>
                    {documento.observacion_revision && (
                      <span className="mt-1 block text-xs text-red-700">
                        Motivo: {documento.observacion_revision}
                      </span>
                    )}
                  </span>
                  <a
                    className="text-sm font-semibold text-brand-amber underline"
                    href={urlDescargaCredencial(documento.id)}
                  >
                    Descargar PDF
                  </a>
                  {experto.estado_verificacion === "verificado" &&
                    documento.estado === "pendiente" &&
                    ["certificacion_adicional", "estudio_adicional"].includes(documento.tipo) && (
                      <div className="grid w-full gap-2 border-t border-slate-200 pt-3">
                        <label className="grid gap-1 text-xs font-semibold text-slate-700">
                          Motivo de rechazo (mínimo 10 caracteres)
                          <textarea
                            className="rounded-lg bg-brand-white px-3 py-2 text-sm font-normal text-brand-navy outline-none focus:ring-2 focus:ring-brand-amber"
                            maxLength={1000}
                            onChange={(evento) => setMotivosCredenciales((actuales) => ({
                              ...actuales,
                              [documento.id]: evento.target.value,
                            }))}
                            rows={2}
                            value={motivosCredenciales[documento.id] ?? ""}
                          />
                        </label>
                        <div className="flex flex-wrap gap-2">
                          <button
                            className="inline-flex min-h-10 items-center gap-2 rounded-lg bg-emerald-700 px-3 text-sm font-semibold text-white hover:bg-emerald-800 disabled:opacity-50"
                            disabled={procesandoCredencial !== null}
                            onClick={() => void decidirActualizacion(documento.id, true)}
                            type="button"
                          >
                            <CheckCircle aria-hidden="true" size={17} /> Aprobar dato
                          </button>
                          <button
                            className="inline-flex min-h-10 items-center gap-2 rounded-lg border border-red-300 px-3 text-sm font-semibold text-red-800 hover:bg-red-50 disabled:opacity-50"
                            disabled={procesandoCredencial !== null || (motivosCredenciales[documento.id]?.trim().length ?? 0) < 10}
                            onClick={() => void decidirActualizacion(documento.id, false)}
                            type="button"
                          >
                            <RotateCcw aria-hidden="true" size={17} /> Rechazar dato
                          </button>
                        </div>
                      </div>
                    )}
                </li>
              ))}
              {experto.documentos.length === 0 && (
                <li className="text-sm text-slate-600">No hay documentos cargados.</li>
              )}
            </ul>
          </section>

          {experto.estado_verificacion === "pendiente" && (
            <section className="rounded-2xl bg-brand-gray-50 p-5 sm:p-7">
              <h2 className="text-lg font-semibold text-slate-950">Decisión administrativa</h2>
              <p className="mt-2 text-sm leading-6 text-slate-600">
                Al admitirlo se desbloquearán los cursos obligatorios. Solo será
                activo después de completarlos.
              </p>
              <label className="mt-5 grid gap-2 text-sm font-semibold text-slate-700">
                Motivo de devolución (mínimo 10 caracteres)
                <textarea
                  className="rounded-lg bg-brand-white px-3 py-2 font-normal text-brand-navy outline-none focus:ring-2 focus:ring-brand-amber"
                  rows={3}
                  maxLength={1000}
                  value={motivo}
                  onChange={(evento) => setMotivo(evento.target.value)}
                />
              </label>
              <div className="mt-5 grid gap-3 sm:grid-cols-2">
                <button
                  className="inline-flex min-h-11 items-center justify-center gap-2 rounded-lg border border-red-300 px-4 text-sm font-semibold text-red-800 hover:bg-red-50 disabled:opacity-50"
                  type="button"
                  disabled={procesando || motivo.trim().length < 10}
                  onClick={() => void decidir(false)}
                >
                  <RotateCcw aria-hidden="true" size={18} /><span className="max-lg:sr-only">Devolver para correcciones</span>
                </button>
                <button
                  className="inline-flex min-h-11 items-center justify-center gap-2 rounded-lg border border-brand-amber bg-brand-navy px-4 text-sm font-semibold text-brand-white hover:bg-brand-white hover:text-brand-navy disabled:opacity-50"
                  type="button"
                  disabled={procesando}
                  onClick={() => void decidir(true)}
                >
                  <Check aria-hidden="true" size={18} /><span className="max-lg:sr-only">{procesando ? "Procesando..." : "Admitir experto"}</span>
                </button>
              </div>
            </section>
          )}
        </aside>
      </div>
    </main>
  );
}

