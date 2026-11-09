"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { Search } from "lucide-react";
import type { ExpertoPendiente } from "@/funcionalidades/admin/esquemas/revision-expertos.schema";
import { listarExpertosPendientes } from "@/servicios/administracion.service";
import { ErrorApi } from "@/servicios/expertos.service";

const alturasBarras = [
  "h-6",
  "h-8",
  "h-10",
  "h-12",
  "h-14",
  "h-16",
  "h-20",
  "h-24",
  "h-28",
  "h-32",
  "h-36",
  "h-40",
] as const;

function mensajeError(error: unknown): string {
  return error instanceof ErrorApi
    ? error.message
    : "Ocurrió un error inesperado al consultar los expedientes pendientes.";
}

function obtenerSolicitudesPorMes(expertos: ExpertoPendiente[]) {
  const ahora = new Date();
  const meses = Array.from({ length: 12 }, (_, indice) => {
    const fecha = new Date(ahora.getFullYear(), ahora.getMonth() - 11 + indice, 1);
    return {
      clave: `${fecha.getFullYear()}-${fecha.getMonth()}`,
      etiqueta: new Intl.DateTimeFormat("es-CO", { month: "short" })
        .format(fecha)
        .replace(".", ""),
      cantidad: 0,
    };
  });
  const mesPorClave = new Map(meses.map((mes) => [mes.clave, mes]));

  for (const experto of expertos) {
    const fecha = new Date(experto.creado_en);
    const mes = mesPorClave.get(`${fecha.getFullYear()}-${fecha.getMonth()}`);
    if (mes) mes.cantidad += 1;
  }

  const maximo = Math.max(1, ...meses.map(({ cantidad }) => cantidad));
  return meses.map((mes, indice) => {
    const proporcion = mes.cantidad / maximo;
    const altura = mes.cantidad === 0
      ? "h-1"
      : alturasBarras[Math.max(0, Math.ceil(proporcion * alturasBarras.length) - 1)];
    return { ...mes, altura, actual: indice === meses.length - 1 };
  });
}

function buscarExperto(experto: ExpertoPendiente, busqueda: string): boolean {
  const termino = busqueda.trim().toLocaleLowerCase("es-CO");
  if (!termino) return true;
  const texto = [
    experto.nombres,
    experto.apellidos,
    experto.correo,
    experto.titulo_profesional,
    experto.resumen_tecnico,
    ...experto.sectores,
    ...experto.especialidades,
    ...experto.certificaciones,
  ]
    .filter(Boolean)
    .join(" ")
    .toLocaleLowerCase("es-CO");

  return texto.includes(termino);
}

function nombreExperto(experto: ExpertoPendiente): string {
  return [experto.nombres, experto.apellidos].filter(Boolean).join(" ") || "Experto";
}

export function PanelAdministracion() {
  const [expertos, setExpertos] = useState<ExpertoPendiente[]>([]);
  const [busqueda, setBusqueda] = useState("");
  const [cargando, setCargando] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let vigente = true;
    listarExpertosPendientes()
      .then((solicitudes) => {
        if (vigente) setExpertos(solicitudes);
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

  const filtrados = expertos.filter((experto) => buscarExperto(experto, busqueda));
  const recientes = [...expertos]
    .sort((a, b) => Date.parse(b.creado_en) - Date.parse(a.creado_en))
    .slice(0, 3);
  const totalDocumentos = expertos.reduce(
    (total, experto) => total + experto.documentos.length,
    0,
  );
  const experiencias = expertos
    .map((experto) => experto.anos_experiencia)
    .filter((anos): anos is number => anos !== null);
  const experienciaPromedio = experiencias.length
    ? new Intl.NumberFormat("es-CO", { minimumFractionDigits: 1, maximumFractionDigits: 1 }).format(experiencias.reduce((total, anos) => total + anos, 0) / experiencias.length)
    : "—";
  const expertosConCertificaciones = expertos.filter(
    (experto) => experto.certificaciones.length > 0,
  ).length;
  const solicitudesPorMes = obtenerSolicitudesPorMes(expertos);

  return (
    <main className="mx-auto w-full max-w-[1600px] px-5 py-7 sm:px-8 sm:py-9">
      <div className="flex flex-col justify-between gap-5 lg:flex-row lg:items-start">
        <div>
          <p className="text-sm font-medium text-slate-500">Centro de operaciones</p>
          <h2 className="mt-1 text-3xl font-semibold tracking-[-0.04em] text-slate-950 sm:text-4xl">
            Panel administrativo <span aria-hidden="true">👋</span>
          </h2>
          <p className="mt-2 text-sm text-slate-600">
            {cargando
              ? "Cargando expedientes para revisar..."
              : error
                ? "No se pudo actualizar el estado de la cola."
                : `Tienes ${expertos.length} ${expertos.length === 1 ? "expediente pendiente" : "expedientes pendientes"} de revisión.`}
          </p>
        </div>
        <label className="relative block w-full lg:max-w-sm">
          <span className="sr-only">Buscar empresa, experto o expediente</span>
          <span className="pointer-events-none absolute inset-y-0 left-4 flex items-center text-slate-400" aria-hidden="true">
            <Search size={16} />
          </span>
          <input
            className="h-12 w-full rounded-full border border-slate-200 bg-white pl-11 pr-4 text-sm text-slate-900 outline-none placeholder:text-slate-400 focus:border-blue-400 focus:ring-4 focus:ring-blue-100"
            onChange={(evento) => setBusqueda(evento.target.value)}
            placeholder="Buscar por experto, correo o especialidad..."
            type="search"
            value={busqueda}
          />
        </label>
      </div>

      {error && (
        <div className="mt-6 rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-800" role="alert">
          {error}
          <Link className="ml-2 font-semibold underline underline-offset-2" href="/admin/revisiones">
            Ir a la cola de revisión
          </Link>
        </div>
      )}

      <section className="mt-8 grid gap-4 sm:grid-cols-2 2xl:grid-cols-4" aria-label="Indicadores de expedientes">
        <article className="rounded-2xl border border-slate-200 bg-white p-5">
          <p className="text-sm text-slate-500">Expedientes pendientes</p>
          <div className="mt-4 flex items-end justify-between gap-3">
            <p className="text-4xl font-semibold tracking-tight text-slate-950">
              {cargando ? "—" : expertos.length}
            </p>
            <span className="rounded-full bg-blue-50 px-3 py-1 text-xs font-medium text-blue-700">
              por revisar
            </span>
          </div>
        </article>
        <article className="rounded-2xl border border-slate-200 bg-white p-5">
          <p className="text-sm text-slate-500">Documentos recibidos</p>
          <div className="mt-4 flex items-end justify-between gap-3">
            <p className="text-4xl font-semibold tracking-tight text-slate-950">
              {cargando ? "—" : totalDocumentos}
            </p>
            <span className="rounded-full bg-slate-100 px-3 py-1 text-xs font-medium text-slate-600">
              en la cola
            </span>
          </div>
        </article>
        <article className="rounded-2xl border border-slate-200 bg-white p-5">
          <p className="text-sm text-slate-500">Perfiles con certificaciones</p>
          <div className="mt-4 flex items-end justify-between gap-3">
            <p className="text-4xl font-semibold tracking-tight text-slate-950">
              {cargando ? "—" : expertosConCertificaciones}
            </p>
            <span className="rounded-full bg-slate-100 px-3 py-1 text-xs font-medium text-slate-600">
              declaradas
            </span>
          </div>
        </article>
        <article className="rounded-2xl border border-slate-200 bg-white p-5">
          <p className="text-sm text-slate-500">Experiencia declarada</p>
          <div className="mt-4 flex items-end justify-between gap-3">
            <p className="text-4xl font-semibold tracking-tight text-slate-950">
              {cargando ? "—" : experienciaPromedio}
            </p>
            <span className="rounded-full bg-slate-100 px-3 py-1 text-xs font-medium text-slate-600">
              años promedio
            </span>
          </div>
        </article>
      </section>

      <section className="mt-7 grid gap-6 xl:grid-cols-[minmax(0,1.8fr)_minmax(19rem,0.9fr)]">
        <article className="rounded-2xl border border-slate-200 bg-white p-5 sm:p-7">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h3 className="font-semibold text-slate-950">Expedientes por mes</h3>
              <p className="mt-1 text-xs text-slate-500">
                Solicitudes pendientes según fecha de registro
              </p>
            </div>
            <span className="text-xs text-slate-500">Últimos 12 meses</span>
          </div>
          {cargando ? (
            <div className="mt-8 flex h-48 items-center justify-center text-sm text-slate-500" role="status">
              Cargando solicitudes...
            </div>
          ) : error ? (
            <div className="mt-8 flex h-48 items-center justify-center text-sm text-slate-500">
              Gráfica no disponible
            </div>
          ) : (
            <div className="mt-8 grid h-48 grid-cols-12 items-end gap-2 sm:gap-3" aria-label="Solicitudes pendientes agrupadas por mes">
              {solicitudesPorMes.map((mes) => (
                <div className="flex h-full flex-col items-center justify-end gap-2" key={mes.clave} title={`${mes.etiqueta}: ${mes.cantidad}`}>
                  <span className="text-[0.65rem] font-medium text-slate-500">
                    {mes.cantidad || ""}
                  </span>
                  <div
                    className={`w-full rounded-t-lg ${mes.altura} ${mes.actual ? "bg-blue-600" : "bg-blue-100"}`}
                    role="img"
                    aria-label={`${mes.etiqueta}: ${mes.cantidad} expedientes pendientes`}
                  />
                  <span className="text-[0.6rem] capitalize text-slate-400 sm:text-xs">
                    {mes.etiqueta}
                  </span>
                </div>
              ))}
            </div>
          )}
        </article>

        <article className="rounded-2xl border border-slate-200 bg-white p-5 sm:p-6">
          <div className="flex items-start justify-between gap-3">
            <div>
              <h3 className="font-semibold text-slate-950">Expertos por verificar</h3>
              <p className="mt-1 text-xs text-slate-500">Expedientes más recientes</p>
            </div>
            <Link className="text-xs font-semibold text-blue-700 hover:text-blue-900" href="/admin/revisiones">
              Ver todos
            </Link>
          </div>
          {cargando ? (
            <p className="mt-5 rounded-2xl bg-slate-100 p-4 text-sm text-slate-500" role="status">
              Cargando perfiles...
            </p>
          ) : !error && recientes.length === 0 ? (
            <p className="mt-5 rounded-2xl bg-slate-100 p-4 text-sm text-slate-600">
              No hay expedientes pendientes.
            </p>
          ) : (
            <ul className="mt-5 grid gap-3">
              {recientes.map((experto) => (
                <li className="flex items-center justify-between gap-3 rounded-2xl bg-slate-100 p-4" key={experto.perfil_id}>
                  <div className="min-w-0">
                    <p className="truncate text-sm font-medium text-slate-900">{nombreExperto(experto)}</p>
                    <p className="mt-1 text-xs leading-5 text-slate-500">
                      {experto.titulo_profesional ?? "Perfil profesional"} · {experto.documentos.length} documentos
                    </p>
                  </div>
                  <Link className="shrink-0 rounded-full bg-white px-3 py-2 text-xs font-semibold text-blue-700 hover:bg-blue-50" href="/admin/revisiones">
                    Revisar
                  </Link>
                </li>
              ))}
            </ul>
          )}
        </article>
      </section>

      <section className="mt-7 overflow-hidden rounded-2xl border border-slate-200 bg-white" aria-live="polite">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-200 px-5 py-4 sm:px-6">
          <div>
            <h3 className="font-semibold text-slate-950">Cola de revisión</h3>
            <p className="mt-1 text-xs text-slate-500">
              Perfiles y credenciales enviados por los expertos
            </p>
          </div>
          <span className="text-xs text-slate-500">
            {busqueda ? `${filtrados.length} resultados` : `${expertos.length} pendientes`}
          </span>
        </div>

        {cargando && (
          <p className="px-5 py-8 text-sm text-slate-500" role="status">
            Cargando expedientes...
          </p>
        )}
        {!cargando && !error && expertos.length === 0 && (
          <p className="px-5 py-8 text-sm text-slate-500">
            No hay perfiles pendientes por revisar.
          </p>
        )}
        {!cargando && !error && expertos.length > 0 && filtrados.length === 0 && (
          <p className="px-5 py-8 text-sm text-slate-500">
            No encontramos expedientes que coincidan con la búsqueda.
          </p>
        )}
        {!cargando && !error && filtrados.length > 0 && (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[760px] text-left text-sm">
              <thead className="bg-slate-50 text-xs font-medium text-slate-500">
                <tr>
                  <th className="px-5 py-3 font-medium sm:px-6">Experto</th>
                  <th className="px-5 py-3 font-medium">Perfil profesional</th>
                  <th className="px-5 py-3 font-medium">Documentos</th>
                  <th className="px-5 py-3 font-medium">Estado</th>
                  <th className="px-5 py-3 font-medium">Acción</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {filtrados.map((experto) => (
                  <tr className="transition hover:bg-slate-50" key={experto.perfil_id}>
                    <td className="px-5 py-4 sm:px-6">
                      <p className="font-medium text-slate-900">{nombreExperto(experto)}</p>
                      <p className="mt-1 text-xs text-slate-500">{experto.correo}</p>
                    </td>
                    <td className="px-5 py-4 text-slate-600">
                      {experto.titulo_profesional ?? "No indicado"}
                    </td>
                    <td className="px-5 py-4 text-slate-600">
                      {experto.documentos.length} archivos
                    </td>
                    <td className="px-5 py-4">
                      <span className="rounded-full bg-amber-50 px-3 py-1.5 text-xs font-medium text-amber-800">
                        Pendiente
                      </span>
                    </td>
                    <td className="px-5 py-4">
                      <Link className="font-semibold text-blue-700 hover:text-blue-900" href="/admin/revisiones">
                        Abrir revisión
                      </Link>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </main>
  );
}
