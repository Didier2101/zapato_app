"use client";

import { useEffect, useState } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { IndicadorCarga } from "@/componentes/navegacion/IndicadorCarga";
import {
  listarCoincidenciasNecesidadAdmin,
  listarNecesidadesAdmin,
} from "@/servicios/administracion.service";
import { ErrorApi } from "@/servicios/expertos.service";
import { describirTarifaEstimada } from "@/funcionalidades/empresas/formato-tarifa";
import { DesgloseEmpresa, DesgloseExperto, DesglosePlataforma } from "@/componentes/comercial/DesgloseEstimacion";
import { dineroCOP } from "@/funcionalidades/comercial/esquemas";
import { mostrarNumero } from "@/funcionalidades/comercial/formato-numero";
import { marcarNecesidadVista } from "@/servicios/notificaciones.service";
import type { NecesidadAdministracion } from "@/funcionalidades/admin/esquemas/necesidades.schema";

function mostrarError(error: unknown): string {
  return error instanceof ErrorApi
    ? error.message
    : "No se pudo completar la consulta administrativa.";
}

function estadoLegible(estado: string): string {
  return estado.replace(/_/g, " ");
}

function mostrarFecha(fecha: string): string {
  return new Intl.DateTimeFormat("es-CO", {
    dateStyle: "medium",
    timeStyle: "short",
  }).format(new Date(fecha));
}

export function PanelNecesidadesAdmin() {
  const [seleccionada, setSeleccionada] = useState<string | null>(null);
  const [errorLectura, setErrorLectura] = useState<string | null>(null);
  const [intentoLectura, setIntentoLectura] = useState(0);
  const consultas = useQueryClient();
  const consultaNecesidades = useQuery({
    queryKey: ["admin", "necesidades"],
    queryFn: listarNecesidadesAdmin,
  });
  const necesidades = consultaNecesidades.data ?? [];
  const seleccionActiva = seleccionada ?? necesidades[0]?.id ?? null;
  const consultaCoincidencias = useQuery({
    queryKey: ["admin", "coincidencias", seleccionActiva],
    queryFn: () => {
      if (!seleccionActiva) throw new Error("Selecciona una necesidad.");
      return listarCoincidenciasNecesidadAdmin(seleccionActiva);
    },
    enabled: Boolean(seleccionActiva),
  });
  const coincidencias = consultaCoincidencias.data;
  const cargandoNecesidades = consultaNecesidades.isPending;
  const cargandoCoincidencias = consultaCoincidencias.isFetching;
  const errorNecesidades = consultaNecesidades.isError ? mostrarError(consultaNecesidades.error) : null;
  const errorCoincidencias = consultaCoincidencias.isError ? mostrarError(consultaCoincidencias.error) : null;

  const necesidadActiva =
    necesidades.find((necesidad) => necesidad.id === seleccionActiva) ?? null;
  const idNecesidadActiva = necesidadActiva?.id;
  const estadoNecesidadActiva = necesidadActiva?.estado;

  useEffect(() => {
    if (!idNecesidadActiva || estadoNecesidadActiva !== "publicada") return;
    let vigente = true;
    marcarNecesidadVista(idNecesidadActiva)
      .then(() => {
        consultas.setQueryData<NecesidadAdministracion[]>(["admin", "necesidades"], (actuales) =>
          actuales?.map((necesidad) => necesidad.id === idNecesidadActiva ? { ...necesidad, sin_ver: false } : necesidad),
        );
        if (vigente) setErrorLectura(null);
      })
      .catch((error: unknown) => { if (vigente) setErrorLectura(mostrarError(error)); });
    return () => { vigente = false; };
  }, [consultas, idNecesidadActiva, estadoNecesidadActiva, intentoLectura]);

  return (
    <main className="mx-auto w-full max-w-[1600px] px-5 py-8 sm:px-8 sm:py-10">
      <header className="max-w-3xl">
        <p className="text-sm font-semibold text-blue-700">Gestión de demanda</p>
        <h1 className="mt-2 text-4xl font-semibold tracking-[-0.04em] text-slate-950">
          Necesidades y candidatos
        </h1>
        <p className="mt-3 leading-7 text-slate-600">
          Revisa las necesidades publicadas, su estado y los perfiles técnicos
          anónimos que superaron los filtros automáticos.
        </p>
      </header>

      {errorNecesidades && (
        <p className="mt-6 rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-800" role="alert">
          {errorNecesidades}
        </p>
      )}
      {errorLectura && (
        <div role="alert" className="mt-6 rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-800">
          <p>{errorLectura}</p>
          <button type="button" className="mt-2 font-semibold underline" onClick={() => setIntentoLectura((intento) => intento + 1)}>
            Reintentar registrar lectura
          </button>
        </div>
      )}

      <div className="mt-8 grid items-start gap-6 xl:grid-cols-[minmax(19rem,0.8fr)_minmax(0,1.5fr)]">
        <section className="rounded-2xl border border-slate-200 bg-white p-5 sm:p-6">
          <div className="flex items-center justify-between gap-3">
            <h2 className="text-xl font-semibold text-slate-950">
              Necesidades
            </h2>
            <span className="rounded-full bg-slate-100 px-3 py-1 text-sm text-slate-600">
              {cargandoNecesidades ? "…" : necesidades.length}
            </span>
          </div>

          {cargandoNecesidades ? (
            <IndicadorCarga mensaje="Cargando necesidades..." />
          ) : errorNecesidades ? null : necesidades.length === 0 ? (
            <p className="mt-5 leading-6 text-slate-600">
              Aún no hay necesidades publicadas por las empresas.
            </p>
          ) : (
            <ul className="mt-5 grid gap-3">
              {necesidades.map((necesidad) => {
                const activa = necesidad.id === seleccionActiva;
                return (
                  <li key={necesidad.id}>
                    <button
                      aria-pressed={activa}
                      className={`w-full rounded-xl border p-4 text-left transition ${
                        activa
                          ? "border-blue-300 bg-blue-50 ring-2 ring-blue-100"
                          : "border-slate-200 hover:border-blue-200 hover:bg-slate-50"
                      }`}
                      onClick={() => setSeleccionada(necesidad.id)}
                      type="button"
                    >
                      <span className="block font-semibold text-slate-950">
                        {necesidad.titulo}
                      </span>
                      {necesidad.sin_ver && (
                        <span className="mt-1 inline-block rounded-full bg-blue-100 px-2 py-0.5 text-xs font-semibold text-blue-800">Sin ver</span>
                      )}
                      <span className="mt-1 block text-sm text-slate-600">
                        {necesidad.empresa}
                      </span>
                      <span className="mt-3 flex flex-wrap items-center justify-between gap-2 text-xs text-slate-500">
                        <span>
                          {necesidad.ciudad ?? "Sin ciudad"} ·{" "}
                          {estadoLegible(necesidad.estado)}
                        </span>
                        <span>
                          {necesidad.cantidad_coincidencias} candidatos
                        </span>
                      </span>
                    </button>
                  </li>
                );
              })}
            </ul>
          )}
        </section>

        <section className="rounded-2xl border border-slate-200 bg-white p-5 sm:p-7">
          {!necesidadActiva ? (
            <p className="text-slate-600">
              Selecciona una necesidad para revisar sus detalles y candidatos.
            </p>
          ) : (
            <>
              <div className="border-b border-slate-100 pb-5">
                <p className="text-sm font-medium text-slate-500">
                  {necesidadActiva.empresa} · {mostrarFecha(necesidadActiva.creado_en)}
                </p>
                <h2 className="mt-2 text-2xl font-semibold text-slate-950">
                  {necesidadActiva.titulo}
                </h2>
                <p className="mt-3 whitespace-pre-wrap leading-7 text-slate-700">
                  {necesidadActiva.descripcion}
                </p>
                <p className="mt-3 text-sm text-slate-500">
                  {necesidadActiva.modalidad} ·{" "}
                  {necesidadActiva.ciudad ?? "Ciudad pendiente"} · Estado:{" "}
                  {estadoLegible(necesidadActiva.estado)}
                </p>
                <p className="mt-2 text-sm text-slate-600">
                  {necesidadActiva.fecha_inicio
                    ? `${new Intl.DateTimeFormat("es-CO", {
                        dateStyle: "long",
                      }).format(new Date(`${necesidadActiva.fecha_inicio}T00:00:00`))} · ${
                        necesidadActiva.tipo_duracion === "dias"
                          ? `${necesidadActiva.cantidad_duracion} día(s) consecutivos · horario diario ${necesidadActiva.hora_inicio?.slice(0, 5) ?? "pendiente"}–${necesidadActiva.hora_fin?.slice(0, 5) ?? "pendiente"}`
                          : `${necesidadActiva.cantidad_duracion} hora(s) desde ${necesidadActiva.hora_inicio?.slice(0, 5) ?? "hora pendiente"}`
                      }`
                    : "Fecha y horario pendientes"}
                </p>
                <div className="mt-5 grid gap-4 sm:grid-cols-2">
                  <div>
                    <h3 className="text-sm font-semibold text-slate-800">
                      Requisitos indispensables
                    </h3>
                    <p className="mt-1 text-sm text-slate-600">
                      {necesidadActiva.requisitos_obligatorios.join(", ") ||
                        "No especificados"}
                    </p>
                  </div>
                  <div>
                    <h3 className="text-sm font-semibold text-slate-800">
                      Certificaciones
                    </h3>
                    <p className="mt-1 text-sm text-slate-600">
                      {necesidadActiva.certificaciones_requeridas.join(", ") ||
                        "No especificadas"}
                    </p>
                  </div>
                  <div>
                    <h3 className="text-sm font-semibold text-slate-800">
                      Experiencia mínima
                    </h3>
                    <p className="mt-1 text-sm text-slate-600">
                      {necesidadActiva.experiencia_minima === null
                        ? "No especificada"
                        : `${necesidadActiva.experiencia_minima} años`}
                    </p>
                  </div>
                  <div>
                    <h3 className="text-sm font-semibold text-slate-800">
                      Tarjeta profesional
                    </h3>
                    <p className="mt-1 text-sm text-slate-600">
                      {necesidadActiva.requiere_tarjeta_profesional
                        ? "Requerida"
                        : "No requerida"}
                    </p>
                  </div>
                  <div>
                    <h3 className="text-sm font-semibold text-slate-800">
                      Presupuesto (COP)
                    </h3>
                    <p className="mt-1 text-sm text-slate-600">
                      {necesidadActiva.presupuesto_minimo === null &&
                      necesidadActiva.presupuesto_maximo === null
                        ? "No especificado"
                        : `${necesidadActiva.presupuesto_minimo === null ? "Sin mínimo" : dineroCOP(Number(necesidadActiva.presupuesto_minimo))} – ${necesidadActiva.presupuesto_maximo === null ? "Sin máximo" : dineroCOP(Number(necesidadActiva.presupuesto_maximo))}`}
                    </p>
                  </div>
                </div>
              </div>

              <div className="mt-6">
                <h3 className="text-xl font-semibold text-slate-950">
                  Candidatos para revisión
                </h3>
                {cargandoCoincidencias ? (
                  <p className="mt-4 text-sm text-slate-500" role="status">
                    Buscando perfiles compatibles...
                  </p>
                ) : errorCoincidencias ? (
                  <p className="mt-4 rounded-lg bg-red-50 p-4 text-sm text-red-800" role="alert">
                    {errorCoincidencias}
                  </p>
                ) : coincidencias?.length ? (
                  <ul className="mt-4 grid gap-4">
                    {coincidencias.map((coincidencia) => {
                      const tarifa = describirTarifaEstimada(coincidencia.valor_estimado, necesidadActiva.tipo_duracion, necesidadActiva.cantidad_duracion);
                      const grupos = [
                        { titulo: "Sectores", valores: coincidencia.sectores },
                        { titulo: "Especialidades", valores: coincidencia.especialidades },
                        { titulo: "Certificaciones declaradas", valores: coincidencia.certificaciones },
                      ];
                      return (
                      <li
                        className="rounded-xl border border-slate-200 p-5"
                        key={coincidencia.codigo_experto}
                      >
                        <div className="flex flex-wrap items-start justify-between gap-3">
                          <div>
                            <p className="font-semibold text-slate-950">
                              {coincidencia.titulo_profesional ??
                                "Especialista técnico"}
                            </p>
                            <p className="mt-1 text-xs text-slate-500">
                              Perfil anónimo · Código{" "}
                              {coincidencia.codigo_experto.slice(0, 8)}
                            </p>
                          </div>
                          <div className="text-right">
                            <p className="text-2xl font-bold text-blue-700">
                              {mostrarNumero(coincidencia.porcentaje)}%
                            </p>
                            <p className="text-xs text-slate-500">
                              {estadoLegible(coincidencia.estado)}
                            </p>
                          </div>
                        </div>
                        {coincidencia.resumen_tecnico && (
                          <section className="mt-4">
                            <h4 className="text-sm font-semibold text-slate-900">Resumen profesional</h4>
                            <p className="mt-2 leading-6 text-slate-700">{coincidencia.resumen_tecnico}</p>
                          </section>
                        )}
                        <div className="mt-4 grid gap-4 sm:grid-cols-2">
                          {grupos.filter((grupo) => grupo.valores.length > 0).map((grupo) => (
                            <section key={grupo.titulo}>
                              <h4 className="text-sm font-semibold text-slate-900">{grupo.titulo}</h4>
                              <ul className="mt-2 flex flex-wrap gap-2">
                                {grupo.valores.map((valor, indice) => (
                                  <li className="rounded-full bg-slate-100 px-3 py-1 text-xs text-slate-700 capitalize" key={`${valor}-${indice}`}>{valor}</li>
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
                        <div className="mt-4 rounded-lg border border-blue-100 bg-blue-50 p-4">
                          <p className="text-xs font-semibold uppercase tracking-wide text-blue-800">Valor base del servicio</p>
                          <p className="mt-1 text-lg font-bold text-slate-950">{tarifa.total}</p>
                          {tarifa.detalle && <p className="mt-1 text-sm text-slate-700">{tarifa.detalle}</p>}
                        </div>
                        <DesgloseEmpresa estimacion={coincidencia.estimacion_empresa} />
                        <DesgloseExperto estimacion={coincidencia.estimacion_experto} />
                        <DesglosePlataforma empresa={coincidencia.estimacion_empresa} experto={coincidencia.estimacion_experto} />
                        {coincidencia.justificacion.some((motivo) => motivo.tipo !== "tarifa") && (
                          <section className="mt-4">
                          <h4 className="text-sm font-semibold text-slate-900">Motivos de compatibilidad</h4>
                          <ul className="mt-2 grid gap-1 text-sm text-slate-600">
                            {coincidencia.justificacion.filter((motivo) => motivo.tipo !== "tarifa").map((motivo, indice) => (
                              <li key={`${motivo.tipo}-${indice}`}>
                                · {motivo.detalle}
                              </li>
                            ))}
                          </ul>
                          </section>
                        )}
                      </li>
                    );})}
                  </ul>
                ) : (
                  <p className="mt-4 rounded-xl bg-amber-50 p-4 leading-6 text-amber-900">
                    No se encontraron expertos que cumplan todos los filtros y
                    superen el umbral de compatibilidad. Verifica ciudad,
                    certificaciones y experiencia solicitada.
                  </p>
                )}
              </div>
            </>
          )}
        </section>
      </div>
    </main>
  );
}
