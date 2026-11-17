"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { Check, Eye, LoaderCircle, Pencil, Power, Search, X } from "lucide-react";
import { FormularioNecesidadEmpresa } from "@/componentes/empresas/FormularioNecesidadEmpresa";
import { useCriterioActivoSwal } from "@/componentes/notificaciones/CriterioActivoSwal";
import type {
  CoincidenciaEmpresa,
  NecesidadEmpresa,
} from "@/funcionalidades/empresas/esquemas/necesidad-empresa.schema";
import { consultarSesion } from "@/servicios/autenticacion.service";
import {
  cancelarSeleccionNecesidadEmpresa,
  buscarExpertosNecesidadEmpresa,
  cambiarEstadoNecesidadEmpresa,
  consultarCoincidenciasEmpresa,
  consultarNecesidadEmpresa,
  seleccionarCoincidenciaEmpresa,
  completarTrabajoEmpresa,
  calificarExpertoEmpresa,
} from "@/servicios/empresas.service";
import { ErrorApi } from "@/servicios/expertos.service";
import { DesgloseEmpresa } from "@/componentes/comercial/DesgloseEstimacion";
import { dineroCOP } from "@/funcionalidades/comercial/esquemas";
import { mostrarNumero } from "@/funcionalidades/comercial/formato-numero";
import { FormularioCalificacionExperto } from "@/componentes/empresas/FormularioCalificacionExperto";
import { EstrellasValoracion } from "@/componentes/valoraciones/EstrellasValoracion";
import type { CrearValoracion } from "@/funcionalidades/valoraciones.schema";

function mostrarError(error: unknown): string {
  return error instanceof ErrorApi
    ? error.message
    : "No se pudo completar la operación. Intenta de nuevo.";
}

function mostrarFecha(fecha: string): string {
  return new Intl.DateTimeFormat("es-CO", { dateStyle: "long" }).format(
    new Date(`${fecha}T00:00:00`),
  );
}

function mostrarFechaHora(fecha: string): string {
  return new Intl.DateTimeFormat("es-CO", {
    dateStyle: "medium",
    timeStyle: "short",
  }).format(new Date(fecha));
}

function mostrarDinero(valor: string | number | null): string {
  if (valor === null) return "No especificado";
  const numero = typeof valor === "number" ? valor : Number(valor);
  return dineroCOP(numero);
}

function PanelCoincidencias({
  coincidencias,
  seleccionando,
  activa,
  tieneSeleccion,
  guardandoAccion,
  guardandoValoracion,
  onCompletar,
  onCalificar,
  onSeleccionar,
  onCancelar,
}: {
  coincidencias: CoincidenciaEmpresa[];
  seleccionando: string | null;
  activa: boolean;
  tieneSeleccion: boolean;
  guardandoAccion: boolean;
  guardandoValoracion: boolean;
  onCompletar: () => void;
  onCalificar: (id: string, datos: Omit<CrearValoracion, "coincidencia_id">) => void;
  onSeleccionar: (id: string) => void;
  onCancelar: () => void;
}) {
  if (coincidencias.length === 0) {
    return (
      <p className="mt-4 rounded-xl bg-amber-50 p-4 leading-6 text-amber-900">
        No hay opciones que cumplan actualmente los filtros. Revisa las fechas,
        disponibilidad, certificaciones y presupuesto solicitados.
      </p>
    );
  }

  return (
    <div className="mt-5 grid gap-4">
      {coincidencias.map((coincidencia, indice) => {
        const grupos = [
          { titulo: "Sectores", valores: coincidencia.sectores },
          { titulo: "Especialidades", valores: coincidencia.especialidades },
          { titulo: "Certificaciones declaradas", valores: coincidencia.certificaciones },
        ];
        return (
        <article
          className={`rounded-xl border p-5 ${
            coincidencia.seleccionada
              ? "border-emerald-300 bg-emerald-50"
              : "border-slate-200 bg-brand-gray-50"
          }`}
          key={coincidencia.coincidencia_id}
        >
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div>
              <p className="text-xs font-semibold uppercase tracking-wide text-slate-500">
                {coincidencia.solicitud_pendiente
                  ? "Solicitud enviada"
                  : coincidencia.seleccionada
                    ? "Experto seleccionado"
                    : `Opción ${indice + 1}`}
              </p>
              <h3 className="mt-1 font-semibold text-slate-950">
                {coincidencia.titulo_profesional ??
                  "Experto compatible"}
              </h3>
              {coincidencia.nivel_academico && (
                <p className="mt-1 text-sm text-slate-600">
                  {coincidencia.nivel_academico}
                  {coincidencia.programa_academico
                    ? ` · ${coincidencia.programa_academico}`
                    : ""}
                </p>
              )}
            </div>
            <span className="rounded-full bg-brand-white px-3 py-1 text-sm font-bold text-brand-navy">
              {mostrarNumero(coincidencia.porcentaje)}% compatible
            </span>
          </div>

          {coincidencia.resumen_tecnico && (
            <section className="mt-5">
              <h4 className="text-sm font-semibold text-slate-900">Resumen profesional</h4>
              <p className="mt-2 whitespace-pre-wrap text-sm leading-6 text-slate-700">{coincidencia.resumen_tecnico}</p>
            </section>
          )}
          <div className="mt-5 grid gap-4 sm:grid-cols-2">
            {grupos.filter((grupo) => grupo.valores.length > 0).map((grupo) => (
              <section key={grupo.titulo}>
                <h4 className="text-sm font-semibold text-slate-900">{grupo.titulo}</h4>
                <ul className="mt-2 flex flex-wrap gap-2">
                  {grupo.valores.map((valor, indiceValor) => (
                    <li className="rounded-full bg-brand-white px-2.5 py-1 text-xs text-brand-navy capitalize" key={`${valor}-${indiceValor}`}>{valor}</li>
                  ))}
                </ul>
              </section>
            ))}
            {coincidencia.anos_experiencia !== null && (
              <section>
                <h4 className="text-sm font-semibold text-slate-900">Experiencia</h4>
                <p className="mt-2 text-sm text-slate-700">{coincidencia.anos_experiencia} años</p>
              </section>
            )}
          </div>
          {coincidencia.justificacion.some((motivo) => motivo.tipo !== "tarifa") && <section className="mt-5">
          <h4 className="text-sm font-semibold text-slate-900">Motivos de compatibilidad</h4>
          <ul className="mt-2 grid gap-1 text-sm text-slate-600">
            {coincidencia.justificacion.filter((motivo) => motivo.tipo !== "tarifa").map((motivo, motivoIndice) => (
              <li key={`${motivo.tipo}-${motivoIndice}`}>
                · {motivo.detalle}
              </li>
            ))}
          </ul>
          </section>}

          <DesgloseEmpresa estimacion={coincidencia.estimacion} />

          <section aria-label="Calificaciones del experto" className="mt-5 border-t border-slate-100 pt-4">
            <EstrellasValoracion
              cantidad={coincidencia.calificaciones.cantidad}
              puntuacion={coincidencia.calificaciones.promedio}
            />
            {coincidencia.calificaciones.porcentaje_recontratacion !== null && (
              <p className="mt-2 text-sm text-slate-600">
                Empresas que volverían a contratar:{" "}
                {Math.round(coincidencia.calificaciones.porcentaje_recontratacion)}%
              </p>
            )}
            {coincidencia.calificaciones.resenas.map((resena, indiceResena) => (
              <blockquote className="mt-3 rounded-lg border border-slate-100 p-3 text-sm text-slate-700" key={`${resena.creado_en}-${indiceResena}`}>
                <p>“{resena.comentario}”</p>
                <footer className="mt-2 flex flex-wrap items-center gap-2 text-xs text-slate-500">
                  <span>Empresa verificada</span>
                  <span aria-hidden="true">·</span>
                  <span>{new Intl.DateTimeFormat("es-CO", { dateStyle: "medium" }).format(new Date(resena.creado_en))}</span>
                </footer>
              </blockquote>
            ))}
          </section>

          {coincidencia.solicitud_pendiente ? (
            <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
              <div>
                <p className="text-sm font-semibold text-amber-900">
                  Esperando la respuesta del experto.
                </p>
                {coincidencia.solicitud_vence_en && (
                  <p className="mt-1 text-sm text-slate-600">
                    Plazo hasta {mostrarFechaHora(coincidencia.solicitud_vence_en)}.
                  </p>
                )}
              </div>
              <button
                className="inline-flex min-h-10 items-center justify-center gap-2 rounded-lg border border-red-200 bg-brand-white px-3 text-sm font-semibold text-red-700 hover:bg-red-50 disabled:opacity-60"
                aria-label="Cancelar solicitud al experto"
                disabled={guardandoAccion}
                onClick={onCancelar}
                type="button"
              >
                <X aria-hidden="true" size={18} />
                Cancelar solicitud
              </button>
            </div>
          ) : coincidencia.seleccionada ? (
            <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
              <p className="text-sm font-semibold text-emerald-800">
                {coincidencia.servicio_completado
                  ? "Trabajo marcado como completado."
                  : "El experto aceptó la solicitud."}
              </p>
              {!coincidencia.servicio_completado && (
                <>
                  <button
                    className="inline-flex min-h-10 items-center justify-center gap-2 rounded-lg border border-brand-amber bg-brand-navy px-3 text-sm font-semibold text-brand-white hover:bg-brand-gray-50 hover:text-brand-navy disabled:opacity-60"
                    disabled={guardandoAccion}
                    onClick={onCompletar}
                    type="button"
                  >
                    {guardandoAccion ? "Guardando..." : "Marcar trabajo completado"}
                  </button>
                  <button
                    className="inline-flex min-h-10 items-center justify-center gap-2 rounded-lg border border-red-200 bg-white px-3 text-sm font-semibold text-red-700 hover:bg-red-50"
                    aria-label="Cancelar colaboración"
                    disabled={guardandoAccion}
                    onClick={onCancelar}
                    type="button"
                  >
                    <X aria-hidden="true" size={18} /><span className="max-lg:sr-only">Cancelar colaboración</span>
                  </button>
                </>
              )}
              {coincidencia.estado_disputa === "pendiente" && (
                <p className="w-full text-sm text-amber-800" role="status">
                  El experto reportó que el trabajo no terminó; la calificación está pausada hasta la revisión administrativa.
                </p>
              )}
              {coincidencia.servicio_completado && !coincidencia.valoracion_realizada && coincidencia.estado_disputa !== "pendiente" && !coincidencia.calificacion_habilitada && coincidencia.calificar_desde && (
                <p className="w-full text-sm text-slate-600" role="status">
                  Podrás calificar desde {mostrarFechaHora(coincidencia.calificar_desde)}. El experto cuenta con 7 días desde la finalización para reportar un desacuerdo.
                </p>
              )}
              {coincidencia.servicio_completado && !coincidencia.valoracion_realizada && coincidencia.estado_disputa !== "pendiente" && coincidencia.calificacion_habilitada && (
                <div className="w-full">
                  <FormularioCalificacionExperto
                    guardando={guardandoValoracion}
                    onEnviar={(datos) => onCalificar(coincidencia.coincidencia_id, datos)}
                  />
                </div>
              )}
              {coincidencia.valoracion_realizada && (
                <p className="w-full text-sm text-emerald-800" role="status">
                  Gracias, ya enviaste la calificación de este trabajo.
                </p>
              )}
            </div>
          ) : (
            <button
              className="mt-4 inline-flex min-h-10 items-center justify-center gap-2 rounded-lg border border-brand-amber bg-brand-navy px-4 text-sm font-semibold text-brand-white transition hover:bg-brand-gray-50 hover:text-brand-navy disabled:cursor-not-allowed disabled:opacity-50"
              disabled={!activa || tieneSeleccion || seleccionando !== null}
              aria-label={seleccionando === coincidencia.coincidencia_id ? "Registrando selección" : activa ? "Elegir este especialista" : "Activa la necesidad para seleccionar"}
              onClick={() => onSeleccionar(coincidencia.coincidencia_id)}
              type="button"
            >
              <Check aria-hidden="true" size={18} /><span className="max-lg:sr-only">{seleccionando === coincidencia.coincidencia_id
                ? "Registrando selección..."
                : activa
                  ? "Elegir este especialista"
                  : "Activa la necesidad para seleccionar"}</span>
            </button>
          )}
        </article>
      );})}
      <p className="text-xs leading-5 text-slate-500">
        Los perfiles son anónimos. Al elegir un experto, le envías una solicitud
        que podrá aceptar o rechazar durante las siguientes 48 horas. Las
        certificaciones pueden ser declaradas; los requisitos obligatorios se
        validan con credenciales revisadas y vigentes.
      </p>
    </div>
  );
}

export function DetalleNecesidadEmpresa({ necesidadId }: { necesidadId: string }) {
  const router = useRouter();
  const confirmar = useCriterioActivoSwal();
  const [necesidad, setNecesidad] = useState<NecesidadEmpresa | null>(null);
  const [coincidencias, setCoincidencias] = useState<CoincidenciaEmpresa[]>([]);
  const [cargando, setCargando] = useState(true);
  const [editando, setEditando] = useState(false);
  const [guardandoAccion, setGuardandoAccion] = useState(false);
  const [buscandoExpertos, setBuscandoExpertos] = useState(false);
  const [mostrarCoincidencias, setMostrarCoincidencias] = useState(false);
  const [seleccionando, setSeleccionando] = useState<string | null>(null);
  const [guardandoValoracion, setGuardandoValoracion] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [mensaje, setMensaje] = useState<string | null>(null);

  async function cargarDetalle() {
    const [detalle, opciones] = await Promise.all([
      consultarNecesidadEmpresa(necesidadId),
      consultarCoincidenciasEmpresa(necesidadId),
    ]);
    setNecesidad(detalle);
    setCoincidencias(opciones);
  }

  useEffect(() => {
    let vigente = true;
    async function cargar() {
      try {
        const usuario = await consultarSesion();
        if (usuario.rol !== "empresa") {
          router.replace(
            usuario.rol === "administrador"
              ? "/admin"
              : usuario.rol === "experto"
                ? "/expertos/perfil"
                : "/",
          );
          return;
        }
        const [detalle, opciones] = await Promise.all([
          consultarNecesidadEmpresa(necesidadId),
          consultarCoincidenciasEmpresa(necesidadId),
        ]);
        if (vigente) {
          setNecesidad(detalle);
          setCoincidencias(opciones);
        }
      } catch (fallo: unknown) {
        if (!vigente) return;
        if (fallo instanceof ErrorApi && fallo.estadoHttp === 401) {
          router.replace("/acceso");
          return;
        }
        setError(mostrarError(fallo));
      } finally {
        if (vigente) setCargando(false);
      }
    }

    void cargar();
    return () => {
      vigente = false;
    };
  }, [necesidadId, router]);

  async function ejecutarAccion(
    operacion: () => Promise<NecesidadEmpresa>,
    confirmacion?: string,
    textoExito?: string,
  ) {
    if (
      confirmacion &&
      !(await confirmar({
        titulo: "Confirmar acción",
        mensaje: confirmacion,
      }))
    ) return;
    setError(null);
    setMensaje(null);
    setGuardandoAccion(true);
    try {
      const actualizada = await operacion();
      setNecesidad(actualizada);
      setMensaje(textoExito ?? "Cambios guardados.");
      try {
        await cargarDetalle();
      } catch (fallo: unknown) {
        setError(
          `El cambio se guardó, pero no se pudo actualizar la vista: ${mostrarError(fallo)}`,
        );
      }
    } catch (fallo: unknown) {
      setError(mostrarError(fallo));
    } finally {
      setGuardandoAccion(false);
    }
  }

  async function elegirEspecialista(coincidenciaId: string) {
    setError(null);
    setGuardandoAccion(true);
    setSeleccionando(coincidenciaId);
    try {
      await seleccionarCoincidenciaEmpresa(necesidadId, coincidenciaId);
      setMensaje(
        "Solicitud enviada al experto. Te avisaremos en la plataforma y por correo cuando responda.",
      );
      try {
        await cargarDetalle();
      } catch (fallo: unknown) {
        setError(
          `La selección se guardó, pero no se pudo actualizar la vista: ${mostrarError(fallo)}`,
        );
      }
    } catch (fallo: unknown) {
      setError(mostrarError(fallo));
    } finally {
      setGuardandoAccion(false);
      setSeleccionando(null);
    }
  }

  async function enviarCalificacion(
    coincidenciaId: string,
    datos: Omit<CrearValoracion, "coincidencia_id">,
  ) {
    setError(null);
    setMensaje(null);
    setGuardandoValoracion(true);
    try {
      await calificarExpertoEmpresa(necesidadId, {
        ...datos,
        coincidencia_id: coincidenciaId,
      });
      setMensaje("Calificación enviada. El promedio ya fue actualizado.");
      try {
        await cargarDetalle();
      } catch (fallo: unknown) {
        setError(
          `La calificación se guardó, pero no se pudo actualizar la vista: ${mostrarError(fallo)}`,
        );
      }
    } catch (fallo: unknown) {
      setError(mostrarError(fallo));
    } finally {
      setGuardandoValoracion(false);
    }
  }

  async function buscarExpertos() {
    setError(null);
    setMensaje(null);
    setBuscandoExpertos(true);
    try {
      const actualizada = await buscarExpertosNecesidadEmpresa(necesidadId);
      setNecesidad(actualizada);
      setMensaje(
        actualizada.cantidad_coincidencias > 0
          ? `La búsqueda encontró ${actualizada.cantidad_coincidencias} experto(s) compatible(s).`
          : "La búsqueda terminó sin encontrar perfiles compatibles. Revisa los requisitos, la ciudad, las fechas y el presupuesto.",
      );
      try {
        await cargarDetalle();
        setMostrarCoincidencias(true);
      } catch (fallo: unknown) {
        setError(
          `La búsqueda se realizó, pero no se pudo actualizar la lista: ${mostrarError(fallo)}`,
        );
      }
    } catch (fallo: unknown) {
      setError(mostrarError(fallo));
    } finally {
      setBuscandoExpertos(false);
    }
  }

  if (cargando) {
    return (
      <main className="mx-auto max-w-6xl px-6 py-16 text-slate-600" aria-live="polite">
        Cargando detalle de la necesidad...
      </main>
    );
  }

  if (!necesidad) {
    return (
      <main className="mx-auto max-w-3xl px-5 py-16">
        <p className="rounded-xl border border-red-200 bg-red-50 p-5 text-red-800" role="alert">
          {error ?? "No se encontró esta necesidad."}
        </p>
        <Link
          className="mt-5 inline-flex font-semibold text-brand-amber underline"
          href="/empresas/necesidades"
        >
          Volver a mis necesidades
        </Link>
      </main>
    );
  }

  const activa = necesidad.estado === "publicada";
  const seleccionada = coincidencias.some(
    (coincidencia) => coincidencia.seleccionada,
  );
  const horaTexto =
    necesidad.tipo_duracion === "dias"
      ? `${necesidad.cantidad_duracion} día(s) consecutivos · horario diario ${necesidad.hora_inicio?.slice(0, 5) ?? "pendiente"}–${necesidad.hora_fin?.slice(0, 5) ?? "pendiente"}`
      : `${necesidad.cantidad_duracion} hora(s) desde ${necesidad.hora_inicio?.slice(0, 5) ?? "hora pendiente"}`;

  return (
    <main className="mx-auto w-full max-w-6xl px-5 py-10 sm:px-8 sm:py-14">
      <Link
        className="text-sm font-semibold text-brand-amber underline underline-offset-2"
        href="/empresas/necesidades"
      >
        Volver al listado
      </Link>

      {error && (
        <p className="mt-5 rounded-lg border border-red-200 bg-red-50 p-4 text-sm text-red-800" role="alert">
          {error}
        </p>
      )}
      {mensaje && (
        <p className="mt-5 rounded-lg border border-emerald-200 bg-emerald-50 p-4 text-sm text-emerald-800" role="status">
          {mensaje}
        </p>
      )}

      {editando ? (
        <FormularioNecesidadEmpresa
          key={necesidad.id}
          necesidad={necesidad}
          onGuardada={(actualizada) => {
            setNecesidad(actualizada);
            setEditando(false);
            void cargarDetalle().catch((fallo: unknown) =>
              setError(mostrarError(fallo)),
            );
            setMensaje(
              "Necesidad actualizada. Busca expertos para consultar candidatos con estos nuevos requisitos.",
            );
          }}
        />
      ) : (
        <>
          <header className="mt-5 flex flex-wrap items-start justify-between gap-5">
            <div className="max-w-3xl">
              <p className="text-sm font-semibold text-brand-amber">
                Detalle de necesidad · {activa ? "Publicada" : "Desactivada"}
              </p>
              <h1 className="mt-2 text-4xl font-semibold tracking-[-0.04em] text-slate-950">
                {necesidad.titulo}
              </h1>
              <p className="mt-3 text-sm text-slate-500">
                Publicada el {mostrarFechaHora(necesidad.creado_en)}
              </p>
            </div>
            <div className="flex flex-wrap gap-2">
              <button
                className="inline-flex min-h-10 items-center justify-center gap-2 rounded-lg border border-brand-amber bg-brand-white px-4 text-sm font-semibold text-brand-navy hover:bg-brand-gray-50 disabled:cursor-not-allowed disabled:opacity-50"
                disabled={guardandoAccion || seleccionada}
                onClick={() => setEditando(true)}
                type="button"
              >
                <Pencil aria-hidden="true" size={18} /><span className="max-lg:sr-only">Editar</span>
              </button>
              <button
                className={`inline-flex min-h-10 items-center justify-center gap-2 rounded-lg px-4 text-sm font-semibold text-white disabled:opacity-60 ${
                  activa
                    ? "bg-amber-600 hover:bg-amber-700"
                    : "bg-emerald-700 hover:bg-emerald-800"
                }`}
                disabled={guardandoAccion}
                onClick={() =>
                  void ejecutarAccion(
                    () => cambiarEstadoNecesidadEmpresa(necesidad.id, !activa),
                    activa
                      ? "La necesidad dejará de mostrarse como activa para nuevos candidatos. ¿Deseas desactivarla?"
                      : "La necesidad volverá a publicarse y recalculará los candidatos. ¿Deseas activarla?",
                    activa ? "Necesidad desactivada." : "Necesidad activada.",
                  )
                }
                type="button"
              >
                <Power aria-hidden="true" size={18} /><span className="max-lg:sr-only">{guardandoAccion
                  ? "Guardando..."
                  : activa
                    ? "Desactivar"
                    : "Activar"}</span>
              </button>
            </div>
          </header>

          {seleccionada && (
            <p className="mt-5 rounded-lg border border-amber-200 bg-amber-50 p-4 text-sm leading-6 text-amber-900">
              {coincidencias.some((coincidencia) => coincidencia.solicitud_pendiente)
                ? "Tu solicitud está pendiente de respuesta. Para editar la necesidad, cancélala desde la tarjeta del experto."
                : "Esta necesidad tiene un experto seleccionado. Para editarla, cancela primero la colaboración desde su tarjeta."}
            </p>
          )}

          <section className="mt-7 rounded-2xl bg-brand-gray-50 p-6 sm:p-8">
            <h2 className="text-xl font-semibold text-slate-950">
              Tu necesidad: descripción y alcance
            </h2>
            <p className="mt-3 whitespace-pre-wrap leading-7 text-slate-700">
              {necesidad.descripcion}
            </p>
            <div className="mt-6 grid gap-5 border-t border-slate-100 pt-5 sm:grid-cols-2 lg:grid-cols-3">
              <div>
                <h3 className="text-sm font-semibold text-slate-800">
                  Fecha y horario
                </h3>
                <p className="mt-1 text-sm text-slate-600">
                  {necesidad.fecha_inicio
                    ? `${mostrarFecha(necesidad.fecha_inicio)} · ${horaTexto}`
                    : "Pendientes"}
                </p>
              </div>
              <div>
                <h3 className="text-sm font-semibold text-slate-800">
                  Ciudad y modalidad
                </h3>
                <p className="mt-1 text-sm text-slate-600">
                  {necesidad.ciudad ?? "Sin ciudad"} · {necesidad.modalidad}
                </p>
              </div>
              <div>
                <h3 className="text-sm font-semibold text-slate-800">
                  Presupuesto total
                </h3>
                <p className="mt-1 text-sm text-slate-600">
                  {necesidad.presupuesto_minimo === null &&
                  necesidad.presupuesto_maximo === null
                    ? "No especificado"
                    : `${mostrarDinero(necesidad.presupuesto_minimo)} – ${mostrarDinero(necesidad.presupuesto_maximo)}`}
                </p>
              </div>
              <div>
                <h3 className="text-sm font-semibold text-slate-800">
                  Requisitos indispensables
                </h3>
                <p className="mt-1 text-sm text-slate-600">
                  {necesidad.requisitos_obligatorios.join(", ") ||
                    "No especificados"}
                </p>
              </div>
              <div>
                <h3 className="text-sm font-semibold text-slate-800">
                  Certificaciones
                </h3>
                <p className="mt-1 text-sm text-slate-600">
                  {necesidad.certificaciones_requeridas.join(", ") ||
                    "No especificadas"}
                </p>
              </div>
              <div>
                <h3 className="text-sm font-semibold text-slate-800">
                  Experiencia y tarjeta profesional
                </h3>
                <p className="mt-1 text-sm text-slate-600">
                  {necesidad.experiencia_minima === null
                    ? "Experiencia sin mínimo"
                    : `${necesidad.experiencia_minima} años mínimo`}
                  {" · "}
                  {necesidad.requiere_tarjeta_profesional
                    ? "Tarjeta requerida"
                    : "Tarjeta no requerida"}
                </p>
              </div>
            </div>
          </section>

          <section className="mt-7 rounded-2xl bg-brand-gray-50 p-6 sm:p-8">
            <div className="flex flex-wrap items-end justify-between gap-4">
              <div>
                <h2 className="text-2xl font-semibold text-slate-950">
                  {seleccionada
                    ? coincidencias.some((coincidencia) => coincidencia.solicitud_pendiente)
                      ? "Esperando respuesta del experto"
                      : "Experto seleccionado"
                    : "Buscar expertos"}
                </h2>
                <p className="mt-1 text-sm text-slate-600">
                  {seleccionada
                    ? coincidencias.some((coincidencia) => coincidencia.solicitud_pendiente)
                      ? "El experto tiene 48 horas para responder. Te avisaremos cuando acepte o rechace."
                      : "El experto aceptó la solicitud. Consulta su tarjeta para continuar con el trabajo."
                    : "La búsqueda no se ejecuta al publicar la necesidad. Al buscar, verás opciones anónimas y sus datos de contacto seguirán protegidos."}
                </p>
              </div>
              <div className="flex flex-wrap items-center gap-3">
                {mostrarCoincidencias && necesidad.busqueda_expertos_en !== null && (
                  <span className="text-sm text-slate-500">
                    {coincidencias.length} opción(es) compatibles
                  </span>
                )}
                {seleccionada ? (
                  <button
                    className="inline-flex min-h-11 items-center justify-center gap-2 rounded-lg border border-brand-amber bg-brand-navy px-5 text-sm font-semibold text-brand-white transition hover:bg-brand-gray-50 hover:text-brand-navy"
                    aria-expanded={mostrarCoincidencias}
                    onClick={() => setMostrarCoincidencias(!mostrarCoincidencias)}
                    type="button"
                  >
                    <Eye aria-hidden="true" size={18} />
                    {mostrarCoincidencias
                      ? "Ocultar especialista"
                      : "Ver especialista seleccionado"}
                  </button>
                ) : (
                  <button
                    className="inline-flex min-h-11 items-center justify-center gap-2 rounded-lg border border-brand-amber bg-brand-navy px-5 text-sm font-semibold text-brand-white transition hover:bg-brand-gray-50 hover:text-brand-navy disabled:cursor-not-allowed disabled:opacity-50"
                    disabled={!activa || guardandoAccion || buscandoExpertos}
                    aria-expanded={mostrarCoincidencias}
                    onClick={() => void buscarExpertos()}
                    type="button"
                  >
                    <Search aria-hidden="true" size={18} />
                    {buscandoExpertos
                      ? "Buscando expertos..."
                      : necesidad.busqueda_expertos_en
                        ? "Buscar de nuevo"
                        : "Buscar expertos"}
                  </button>
                )}
              </div>
            </div>
            {!mostrarCoincidencias ? (
              <p className="mt-5 rounded-xl bg-brand-gray-50 p-4 text-sm leading-6 text-slate-600">
                {seleccionada
                  ? "Presiona «Ver experto seleccionado» para mostrar el perfil y las acciones disponibles."
                  : necesidad.busqueda_expertos_en === null
                    ? "Presiona «Buscar expertos» cuando quieras consultar perfiles compatibles. La búsqueda está disponible cuando la necesidad está activa."
                    : "Hay una búsqueda anterior. Presiona «Buscar de nuevo» para consultar y ver los perfiles compatibles."}
              </p>
            ) : (
              <PanelCoincidencias
                activa={activa}
                coincidencias={coincidencias}
                onCancelar={() =>
                  void ejecutarAccion(
                    () => cancelarSeleccionNecesidadEmpresa(necesidad.id),
                    "Se cancelará tu selección y volverán a habilitarse las opciones. ¿Continuar?",
                    "Selección cancelada. Ya puedes editar la necesidad o elegir otra opción.",
                  )
                }
                onCompletar={() =>
                  void ejecutarAccion(
                    () => completarTrabajoEmpresa(necesidad.id),
                    "Confirma que el trabajo seleccionado ya fue realizado. El experto podrá reportar un desacuerdo.",
                    "Trabajo marcado como completado. Podrás calificar al experto después de 7 días.",
                  )
                }
                onCalificar={(id, datos) => void enviarCalificacion(id, datos)}
                onSeleccionar={(id) => void elegirEspecialista(id)}
                guardandoAccion={guardandoAccion}
                guardandoValoracion={guardandoValoracion}
                seleccionando={seleccionando}
                tieneSeleccion={seleccionada}
              />
            )}
          </section>
        </>
      )}
      {buscandoExpertos && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center bg-slate-950/60 p-5 backdrop-blur-sm">
          <div
            aria-labelledby="buscando-especialistas-titulo"
            aria-modal="true"
            className="w-full max-w-sm rounded-2xl bg-brand-white p-8 text-center shadow-2xl"
            role="dialog"
          >
            <LoaderCircle
              aria-hidden="true"
              className="mx-auto animate-spin text-brand-amber motion-reduce:animate-none"
              size={40}
            />
            <h2
              className="mt-4 text-xl font-semibold text-brand-navy"
              id="buscando-especialistas-titulo"
            >
              Buscando especialistas
            </h2>
            <p className="mt-2 text-sm text-slate-600">
              Estamos revisando los perfiles compatibles con tu necesidad.
            </p>
          </div>
        </div>
      )}
    </main>
  );
}

