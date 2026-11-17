"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { Check, Clock3, RefreshCw, X } from "lucide-react";
import { IndicadorCarga } from "@/componentes/navegacion/IndicadorCarga";
import type { OportunidadExperto } from "@/funcionalidades/expertos/esquemas/oportunidades.schema";
import { consultarSesion } from "@/servicios/autenticacion.service";
import { ErrorApi } from "@/servicios/expertos.service";
import {
  consultarOportunidadesExperto,
  responderSolicitudExperto,
} from "@/servicios/oportunidades-experto.service";
import { DesgloseExperto } from "@/componentes/comercial/DesgloseEstimacion";
import { mostrarNumero } from "@/funcionalidades/comercial/formato-numero";

function mostrarFecha(fecha: string): string {
  return new Intl.DateTimeFormat("es-CO", { dateStyle: "long" }).format(
    new Date(`${fecha}T00:00:00`),
  );
}

function mostrarHorario(oportunidad: OportunidadExperto): string {
  const inicio = oportunidad.hora_inicio?.slice(0, 5);
  if (oportunidad.tipo_duracion === "horas") {
    return inicio ?? "Horario por definir";
  }
  const fin = oportunidad.hora_fin?.slice(0, 5);
  return inicio && fin ? `${inicio} a ${fin}` : "Horario por definir";
}

function mostrarFechaHora(fecha: string): string {
  return new Intl.DateTimeFormat("es-CO", {
    dateStyle: "medium",
    timeStyle: "short",
  }).format(new Date(fecha));
}

function mensajeError(error: unknown): string {
  return error instanceof ErrorApi
    ? error.message
    : "No se pudieron cargar tus oportunidades.";
}

function TarjetaOportunidad({
  oportunidad,
  onResponder,
  solicitudEnCurso,
}: {
  oportunidad: OportunidadExperto;
  onResponder: (coincidenciaId: string, respuesta: "aceptar" | "rechazar") => void;
  solicitudEnCurso: string | null;
}) {
  return (
    <article className="rounded-2xl bg-brand-gray-50 p-5 sm:p-7">
      <div className="flex flex-col items-center justify-between gap-3 text-center sm:flex-row sm:items-start sm:text-left">
        <div className="min-w-0">
          <span
            className={`rounded-full px-3 py-1 text-xs font-semibold ${
              oportunidad.solicitud_pendiente
                ? "bg-amber-100 text-amber-900"
                : oportunidad.seleccionada
                  ? "bg-emerald-100 text-emerald-900"
                : "bg-brand-gray-50 text-brand-amber"
            }`}
          >
            {oportunidad.solicitud_pendiente
              ? "Solicitud pendiente de respuesta"
              : oportunidad.seleccionada
                ? "Solicitud aceptada"
              : "Oportunidad compatible"}
          </span>
          <h2 className="mt-3 break-words text-xl font-semibold text-brand-navy">
            {oportunidad.titulo}
          </h2>
        </div>
        <span className="rounded-full bg-brand-gray-50 px-3 py-1 text-center text-sm font-bold text-brand-navy">
          {mostrarNumero(oportunidad.porcentaje)}% compatible
        </span>
      </div>

      <p className="mt-3 whitespace-pre-wrap text-center text-sm leading-6 text-brand-navy sm:text-left">
        {oportunidad.descripcion}
      </p>

      <dl className="mt-5 grid gap-3 text-center text-sm sm:grid-cols-2 sm:text-left">
        <div>
          <dt className="font-semibold text-brand-navy">Lugar</dt>
          <dd className="mt-1 text-brand-navy">
            {oportunidad.ciudad ?? "Por definir"}
          </dd>
        </div>
        <div>
          <dt className="font-semibold text-brand-navy">Fecha y horario</dt>
          <dd className="mt-1 text-brand-navy">
            {oportunidad.fecha_inicio
              ? mostrarFecha(oportunidad.fecha_inicio)
              : "Por definir"}{" "}
            · {mostrarHorario(oportunidad)}
          </dd>
        </div>
        <div>
          <dt className="font-semibold text-brand-navy">Duración</dt>
          <dd className="mt-1 text-brand-navy">
            {oportunidad.cantidad_duracion && oportunidad.tipo_duracion
              ? `${oportunidad.cantidad_duracion} ${
                  oportunidad.tipo_duracion === "horas" ? "horas" : "días"
                }`
              : "Por definir"}
          </dd>
        </div>
        {oportunidad.experiencia_minima !== null && (
          <div>
            <dt className="font-semibold text-brand-navy">
              Experiencia mínima
            </dt>
            <dd className="mt-1 text-brand-navy">
              {oportunidad.experiencia_minima} años
            </dd>
          </div>
        )}
      </dl>

      {oportunidad.requisitos_obligatorios.length > 0 && (
        <section className="mt-5">
          <h3 className="text-sm font-semibold text-brand-navy">
            Requisitos
          </h3>
          <ul className="mt-2 list-inside list-disc space-y-1 text-sm text-brand-navy">
            {oportunidad.requisitos_obligatorios.map((requisito) => (
              <li key={requisito}>{requisito}</li>
            ))}
          </ul>
        </section>
      )}

      {oportunidad.certificaciones_requeridas.length > 0 && (
        <section className="mt-4">
          <h3 className="text-sm font-semibold text-brand-navy">
            Certificaciones solicitadas
          </h3>
          <ul className="mt-2 flex flex-wrap gap-2">
            {oportunidad.certificaciones_requeridas.map((certificacion) => (
              <li
                className="rounded-full bg-brand-gray-50 px-3 py-1 text-xs text-brand-navy"
                key={certificacion}
              >
                {certificacion}
              </li>
            ))}
          </ul>
        </section>
      )}

      <DesgloseExperto estimacion={oportunidad.estimacion} />
      <ul className="mt-5 grid gap-1 border-t border-brand-amber pt-4 text-sm text-brand-navy">
        {oportunidad.justificacion.filter((motivo) => motivo.tipo !== "tarifa").map((motivo, indice) => (
          <li key={`${motivo.tipo}-${indice}`}>· {motivo.detalle}</li>
        ))}
      </ul>

      {oportunidad.solicitud_pendiente ? (
        <div className="mt-4 rounded-lg bg-amber-50 p-4 text-sm text-amber-950">
          <p>
            La empresa te solicita para esta necesidad. Acepta o rechaza dentro
            de las 48 horas indicadas.
          </p>
          {oportunidad.solicitud_vence_en && (
            <p className="mt-2 inline-flex items-center gap-2 font-semibold">
              <Clock3 aria-hidden="true" size={16} />
              Responde antes del {mostrarFechaHora(oportunidad.solicitud_vence_en)}.
            </p>
          )}
          <div className="mt-4 flex flex-wrap gap-3">
            <button
              className="inline-flex min-h-11 items-center gap-2 rounded-lg bg-brand-navy px-4 font-semibold text-brand-white hover:bg-brand-gray-50 hover:text-brand-navy disabled:cursor-wait disabled:opacity-60"
              disabled={solicitudEnCurso !== null}
              onClick={() => onResponder(oportunidad.coincidencia_id, "aceptar")}
              type="button"
            >
              <Check aria-hidden="true" size={18} />
              {solicitudEnCurso === oportunidad.coincidencia_id
                ? "Guardando..."
                : "Aceptar solicitud"}
            </button>
            <button
              className="inline-flex min-h-11 items-center gap-2 rounded-lg border border-slate-300 bg-brand-white px-4 font-semibold text-brand-navy hover:bg-brand-gray-50 disabled:cursor-wait disabled:opacity-60"
              disabled={solicitudEnCurso !== null}
              onClick={() => onResponder(oportunidad.coincidencia_id, "rechazar")}
              type="button"
            >
              <X aria-hidden="true" size={18} />
              Rechazar
            </button>
          </div>
        </div>
      ) : oportunidad.seleccionada ? (
        <p className="mt-4 rounded-lg bg-emerald-50 p-3 text-sm text-emerald-900" role="status">
          Aceptaste la solicitud. La empresa recibió un aviso para continuar con
          la coordinación.
        </p>
      ) : (
        <p className="mt-4 rounded-lg bg-brand-gray-50 p-3 text-xs leading-5 text-brand-navy">
          La empresa y sus datos de contacto permanecen reservados. Una
          oportunidad compatible no inicia un acuerdo.
        </p>
      )}
    </article>
  );
}

export function PanelOportunidadesExperto() {
  const router = useRouter();
  const [solicitudEnCurso, setSolicitudEnCurso] = useState<string | null>(null);
  const [errorSolicitud, setErrorSolicitud] = useState<string | null>(null);
  const [mensajeSolicitud, setMensajeSolicitud] = useState<string | null>(null);
  const consulta = useQuery({
    queryKey: ["experto", "oportunidades"],
    queryFn: async () => {
      const usuario = await consultarSesion();
      if (usuario.rol !== "experto") {
        return { redireccion: usuario.rol === "administrador"
          ? "/admin"
          : usuario.rol === "empresa"
            ? "/empresas"
            : "/acceso" };
      }
      return { resultado: await consultarOportunidadesExperto() };
    },
  });
  const redireccion = consulta.data?.redireccion ??
    (consulta.error instanceof ErrorApi && consulta.error.estadoHttp === 401 ? "/acceso" : null);

  useEffect(() => {
    if (redireccion) router.replace(redireccion);
  }, [redireccion, router]);
  const cargando = consulta.isFetching || Boolean(redireccion);
  const error = consulta.isError && !redireccion ? mensajeError(consulta.error) : null;
  const resultado = error || redireccion ? null : consulta.data?.resultado;

  async function responder(
    coincidenciaId: string,
    decision: "aceptar" | "rechazar",
  ) {
    setSolicitudEnCurso(coincidenciaId);
    setErrorSolicitud(null);
    setMensajeSolicitud(null);
    try {
      await responderSolicitudExperto(coincidenciaId, decision);
      setMensajeSolicitud(
        decision === "aceptar"
          ? "Aceptaste la solicitud. La empresa recibirá una notificación."
          : "Rechazaste la solicitud. La empresa recibirá una notificación.",
      );
      await consulta.refetch();
    } catch (fallo: unknown) {
      setErrorSolicitud(mensajeError(fallo));
    } finally {
      setSolicitudEnCurso(null);
    }
  }

  return (
    <main className="mx-auto w-full max-w-5xl px-4 py-8 sm:px-8 sm:py-12">
      <p className="text-center text-xs font-bold uppercase tracking-[0.14em] text-brand-amber sm:text-left">
        Mi espacio profesional
      </p>
      <h1 className="mt-3 text-center text-3xl font-semibold tracking-[-0.04em] text-brand-navy sm:text-left sm:text-4xl">
        Oportunidades para ti
      </h1>
      <p className="mx-auto mt-3 max-w-3xl text-center leading-7 text-brand-navy sm:mx-0 sm:text-left">
        Revisa necesidades compatibles con tu experiencia, disponibilidad y
        credenciales. La identidad de las empresas se mantiene protegida.
      </p>

      {errorSolicitud && (
        <p className="mt-5 rounded-lg border border-red-200 bg-red-50 p-4 text-sm text-red-800" role="alert">
          {errorSolicitud}
        </p>
      )}
      {mensajeSolicitud && (
        <p className="mt-5 rounded-lg border border-emerald-200 bg-emerald-50 p-4 text-sm text-emerald-800" role="status">
          {mensajeSolicitud}
        </p>
      )}

      {cargando && (
        <IndicadorCarga variante="experto" mensaje="Buscando oportunidades compatibles..." />
      )}

      {!cargando && error && (
        <section
          className="mt-8 rounded-xl bg-brand-gray-50 p-6 text-brand-navy"
          role="alert"
        >
          <p>{error}</p>
          <button
            className="mt-4 inline-flex items-center gap-2 font-semibold underline"
            onClick={() => void consulta.refetch()}
            type="button"
          >
            <RefreshCw aria-hidden="true" size={17} /><span className="max-lg:sr-only">Intentar de nuevo</span>
          </button>
        </section>
      )}

      {!cargando && resultado && !resultado.habilitado && (
        <section className="mt-8 rounded-xl bg-brand-gray-50 p-6 text-brand-navy">
          <h2 className="text-lg font-semibold">
            Aún no puedes recibir oportunidades
          </h2>
          <p className="mt-2 leading-7">{resultado.mensaje}</p>
          <div className="mt-4 flex flex-col items-center gap-3 sm:flex-row sm:items-start">
            <Link className="inline-flex text-center font-semibold text-brand-amber underline" href="/expertos/perfil">
              Revisar mi perfil
            </Link>
            <Link className="inline-flex text-center font-semibold text-brand-amber underline" href="/expertos/servicios">
              Revisar mi disponibilidad
            </Link>
          </div>
        </section>
      )}

      {!cargando && resultado?.habilitado && (
        <>
          <p className="mt-8 text-sm text-brand-navy" role="status">
            {resultado.mensaje}
          </p>
          {resultado.oportunidades.length === 0 ? (
            <section className="mt-4 rounded-xl bg-brand-gray-50 p-6">
              <p className="leading-7 text-brand-navy">
                Cuando se publique una necesidad compatible, aparecerá aquí.
                Mantén actualizados tus días disponibles y tu perfil técnico.
              </p>
            </section>
          ) : (
            <div className="mt-5 grid gap-5">
              {resultado.oportunidades.map((oportunidad) => (
                <TarjetaOportunidad
                  key={oportunidad.necesidad_id}
                  oportunidad={oportunidad}
                  onResponder={(id, decision) => void responder(id, decision)}
                  solicitudEnCurso={solicitudEnCurso}
                />
              ))}
            </div>
          )}
        </>
      )}
    </main>
  );
}
